import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NavTabs } from "../primitives/nav-tabs";
import { Tabs, TabsList, TabsTrigger } from "../primitives/tabs";

// Six tabs of 100px in a row 250px wide: jsdom lays nothing out, so the boxes are said here.
const scrolled = new WeakMap<Element, number>();
const scrollBy = vi.fn(function (this: HTMLElement, options: { left: number }) {
    scrolled.set(this, Math.max(0, Math.min(350, (scrolled.get(this) ?? 0) + options.left)));
});
const proto = HTMLElement.prototype;
const keys = ["a", "b", "c", "d", "e", "f"];

beforeEach(() => {
    Object.defineProperty(proto, "scrollBy", { configurable: true, value: scrollBy });
    Object.defineProperty(proto, "clientWidth", { configurable: true, get: () => 250 });
    Object.defineProperty(proto, "scrollWidth", { configurable: true, get: () => 600 });
    vi.spyOn(proto, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
        const row = this.closest("nav, [role=tablist]")!;
        const tab = keys.indexOf(this.textContent ?? "");
        const left = this === row ? 0 : tab * 100 - (scrolled.get(row) ?? 0);
        return { left, width: this === row ? 250 : 100, right: left + (this === row ? 250 : 100) } as DOMRect;
    });
    vi.stubGlobal("ResizeObserver", undefined);
});
afterEach(() => {
    scrollBy.mockClear();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    for (const key of ["scrollBy", "clientWidth", "scrollWidth"]) delete (proto as unknown as Record<string, unknown>)[key];
});

const tabs = keys.map((key) => ({ key, label: key }));

describe("a row of tabs wider than its place", () => {
    it("brings the chosen nav tab into view and marks the cut edges", () => {
        const { rerender, container } = render(<NavTabs tabs={tabs} activeKey="e" />);
        const row = container.querySelector("nav")!;
        // e is 400..500: its middle goes to the middle of the row
        expect(scrollBy).toHaveBeenLastCalledWith({ left: 325, behavior: "auto" });
        expect(row).toHaveAttribute("data-tabs-cut-left");
        expect(row).toHaveAttribute("data-tabs-cut-right");
        rerender(<NavTabs tabs={tabs} activeKey="f" />);
        expect(scrollBy).toHaveBeenCalledTimes(2);
        fireEvent.scroll(row);
        expect(row).not.toHaveAttribute("data-tabs-cut-right");
    });

    it("leaves a tab in plain sight where it is, and a row the reader moved", () => {
        const { rerender, container } = render(<NavTabs tabs={tabs} activeKey="b" />);
        expect(scrollBy).not.toHaveBeenCalled();
        scrolled.set(container.querySelector("nav")!, 200);
        rerender(<NavTabs tabs={tabs} activeKey="b" />);
        expect(scrollBy).not.toHaveBeenCalled();
    });

    it("does the same for Tabs, when the choice changes without the list rendering", async () => {
        render(
            <Tabs defaultValue="a">
                <TabsList aria-label="t">
                    {keys.map((key) => <TabsTrigger key={key} value={key}>{key}</TabsTrigger>)}
                </TabsList>
            </Tabs>,
        );
        expect(scrollBy).not.toHaveBeenCalled();
        await act(async () => { fireEvent.mouseDown(screen.getByRole("tab", { name: "d" })); });
        expect(scrollBy).toHaveBeenCalledOnce();
        expect(screen.getByRole("tablist")).toHaveAttribute("data-tabs-cut-right");
    });
});

function Closable({ onClose = () => {} }: { onClose?: (key: string, next?: string) => void }) {
    const [open, setOpen] = useState(["a", "b", "c"]);
    const [active, setActive] = useState("b");
    return (
        <NavTabs
            tabs={open.map((key) => ({ key, label: key, closable: key !== "a" }))}
            activeKey={active}
            onChange={setActive}
            onClose={(key, next) => {
                onClose(key, next);
                setOpen((all) => all.filter((each) => each !== key));
            }}
        />
    );
}

describe("closable tabs", () => {
    it("closes from the button, shows the neighbour and keeps one that cannot be closed", () => {
        const onClose = vi.fn();
        render(<Closable onClose={onClose} />);
        expect(screen.queryByRole("button", { name: "Close a" })).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Close b" }));
        expect(onClose).toHaveBeenCalledWith("b", "c");
        expect(screen.getByRole("button", { name: "c" })).toHaveAttribute("aria-current", "true");
    });

    it("closes with Delete, Backspace and the middle button, and moves the focus to the neighbour", () => {
        render(<Closable />);
        const b = screen.getByRole("button", { name: "b" });
        b.focus();
        fireEvent.keyDown(b, { key: "Delete" });
        expect(screen.getByRole("button", { name: "c" })).toHaveFocus();
        // the last one: the focus goes to the one before
        fireEvent.keyDown(screen.getByRole("button", { name: "c" }), { key: "Backspace" });
        expect(screen.getByRole("button", { name: "a" })).toHaveFocus();
        fireEvent.keyDown(screen.getByRole("button", { name: "a" }), { key: "Delete" });
        screen.getByRole("button", { name: "a" });
    });

    it("does the same for Tabs", async () => {
        const gone = vi.fn();
        function Host() {
            const [open, setOpen] = useState(["a", "b", "c"]);
            return (
                <Tabs defaultValue="b">
                    <TabsList aria-label="t">
                        {open.map((key) => <TabsTrigger key={key} value={key} onClose={key === "a" ? undefined : () => { gone(key); setOpen((all) => all.filter((each) => each !== key)); }}>{key}</TabsTrigger>)}
                    </TabsList>
                </Tabs>
            );
        }
        const { container } = render(<Host />);
        const tab = (name: string) => screen.getByRole("tab", { name });
        // the cross closes without choosing
        const cross = tab("c").querySelector("[data-tab-close]")!;
        fireEvent.mouseDown(cross);
        expect(tab("b")).toHaveAttribute("aria-selected", "true");
        fireEvent.click(cross);
        expect(gone).toHaveBeenCalledWith("c");
        expect(container.querySelectorAll('[role="tab"]')).toHaveLength(2);
        await act(async () => { tab("b").focus(); });
        await act(async () => { fireEvent.keyDown(tab("b"), { key: "Delete" }); });
        expect(tab("a")).toHaveFocus();
        expect(tab("a")).toHaveAttribute("aria-selected", "true");
        await act(async () => { fireEvent(tab("a"), new MouseEvent("auxclick", { bubbles: true, button: 1 })); });
        expect(gone).toHaveBeenCalledTimes(2);
    });

    it("gives a screen reader a named button beside the list for the chosen tab", async () => {
        function Host() {
            const [open, setOpen] = useState(["a", "b", "c"]);
            return (
                <Tabs defaultValue="b">
                    <TabsList aria-label="t">
                        {open.map((key) => <TabsTrigger key={key} value={key} onClose={key === "a" ? undefined : () => setOpen((all) => all.filter((each) => each !== key))}>{key}</TabsTrigger>)}
                    </TabsList>
                </Tabs>
            );
        }
        render(<Host />);
        const button = screen.getByRole("button", { name: "Close b" });
        expect(screen.getByRole("tablist")).not.toContainElement(button);
        button.focus();
        await act(async () => { fireEvent.click(button); });
        expect(screen.queryByRole("tab", { name: "b" })).toBeNull();
        expect(screen.getByRole("tab", { name: "c" })).toHaveFocus();
        screen.getByRole("button", { name: "Close c" });
        await act(async () => { fireEvent.mouseDown(screen.getByRole("tab", { name: "a" })); });
        expect(screen.queryByRole("button", { name: /^Close/ })).toBeNull();
    });
});
