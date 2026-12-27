import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../primitives/hover-card";
import { NavItem } from "../primitives/nav-item";
import { Steps } from "../primitives/steps";
import { Sidebar } from "../patterns/sidebar";

afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("HoverCard", () => {
    const view = () => render(
        <HoverCard>
            <HoverCardTrigger asChild><a href="/ada">Ada</a></HoverCardTrigger>
            <HoverCardContent>About Ada</HoverCardContent>
        </HoverCard>,
    );

    it("comes after a rest, stays in the card, and goes by itself", () => {
        vi.useFakeTimers();
        view();
        const link = screen.getByRole("link");
        fireEvent.pointerEnter(link, { pointerType: "mouse" });
        act(() => { vi.advanceTimersByTime(100); });
        expect(screen.queryByText("About Ada")).toBeNull();
        act(() => { vi.advanceTimersByTime(300); });
        const card = screen.getByRole("dialog");
        fireEvent.pointerLeave(link, { pointerType: "mouse" });
        fireEvent.pointerEnter(card);
        act(() => { vi.advanceTimersByTime(500); });
        expect(screen.queryByText("About Ada")).toBeTruthy();
        fireEvent.pointerLeave(card, { pointerType: "mouse" });
        act(() => { vi.advanceTimersByTime(500); });
        expect(screen.queryByText("About Ada")).toBeNull();
    });

    it("leaves a mouse's press on a link to the link, and shows the card to a tap", () => {
        view();
        const link = screen.getByRole("link");
        fireEvent.pointerDown(link, { pointerType: "mouse" });
        expect(fireEvent.click(link)).toBe(true);
        expect(screen.queryByText("About Ada")).toBeNull();
        fireEvent.pointerDown(link, { pointerType: "touch" });
        expect(fireEvent.click(link)).toBe(false);
        expect(screen.getByText("About Ada")).toBeTruthy();
    });
});

const sections = [{ items: [
    { label: "Home", href: "/" },
    { label: "Workspace", href: "/workspace", items: [{ label: "Members", href: "/members" }, { label: "Roles", href: "/roles" }] },
] }];
const folded = (name: string) => !!screen.getByText(name).closest(".yunui-fold")?.hasAttribute("data-folded");

describe("folding navigation", () => {
    beforeEach(() => {
        const kept = new Map<string, string>();
        vi.stubGlobal("localStorage", { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) });
    });

    it("opens the folder with the current page, keeps that page in sight when shut, and remembers", () => {
        const change = vi.fn();
        const { unmount } = render(<Sidebar appName="A" currentPath="/members" sections={sections} onOpenItemsChange={change} />);
        const folder = screen.getByRole("button", { name: /^Workspace/ });
        expect(folder.getAttribute("aria-expanded")).toBe("true");
        expect(folder.textContent).not.toContain("+1");
        fireEvent.click(folder);
        expect(folder.textContent).toContain("+1");
        expect(folder.textContent).toContain("1 more hidden");
        expect(change).toHaveBeenLastCalledWith([]);
        expect(folded("Members")).toBe(false);
        expect(folded("Roles")).toBe(true);
        unmount();
        render(<Sidebar appName="A" currentPath="/members" sections={sections} />);
        expect(screen.getByRole("button", { name: /^Workspace/ }).getAttribute("aria-expanded")).toBe("false");
        vi.unstubAllGlobals();
    });

    it("lights a folder's row only when the page is no row of its own", () => {
        render(<Sidebar appName="A" currentPath="/workspace" sections={sections} />);
        expect(screen.getByRole("button", { name: /^Workspace/ }).className).toContain("active");
    });

    it("folds NavItem rows the same way", () => {
        render(<NavItem label="Documents" items={[{ label: "Drafts", active: true }, { label: "Archive" }]} />);
        const folder = screen.getByRole("button", { name: "Documents" });
        expect(folder.getAttribute("aria-expanded")).toBe("true");
        fireEvent.click(folder);
        expect(folded("Drafts")).toBe(false);
        expect(folded("Archive")).toBe(true);
    });
});

describe("Steps", () => {
    const steps = [{ title: "Account" }, { title: "Payment", error: "Card declined" }, { title: "Team", optional: true }];

    it("says done, failed and optional, and goes back to what can be gone back to", () => {
        const go = vi.fn();
        render(<Steps orientation="horizontal" current={2} steps={steps} onStepChange={go} />);
        expect(screen.getByText("Completed")).toBeTruthy();
        expect(screen.getByText("Failed")).toBeTruthy();
        expect(screen.getByText("Team").getAttribute("aria-current")).toBe("step");
        const buttons = screen.getAllByRole("button");
        expect(buttons).toHaveLength(2);
        fireEvent.click(buttons[0]);
        expect(go).toHaveBeenCalledWith(0);
    });

    it("names a failure elsewhere where there is room for one line only", () => {
        vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(280);
        render(<Steps orientation="horizontal" current={2} steps={steps} />);
        expect(document.querySelector("[data-slot=steps-now]")!.textContent).toContain("Payment: Card declined");
        vi.restoreAllMocks();
    });

    it("has nothing to press without onStepChange", () => {
        render(<Steps current={1} steps={steps} />);
        expect(screen.queryByRole("button")).toBeNull();
    });
});
