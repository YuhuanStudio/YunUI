import { describe, it, expect, vi } from "vitest";
import { useRef, useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import {
    StatusIsland,
    StatusIslandCard,
    StatusIslandHeader,
    StatusIslandMetric,
    StatusIslandNavRow,
    StatusIslandNavGroup,
} from "../patterns";

function Host({ onNav }: { onNav?: () => void }) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLButtonElement>(null);
    return (
        <div>
            <button ref={ref} onClick={() => setOpen((v) => !v)}>
                trigger
            </button>
            <button>outside</button>
            <StatusIsland open={open} onClose={() => setOpen(false)} anchorRef={ref} label="Engine status">
                <StatusIslandHeader title="Qwen" tag="VLM" subtitle="0.1.3 · 2 h" action={<button>Overview</button>} />
                <StatusIslandCard title="Memory">
                    <StatusIslandMetric label="Swap" value="1.2" unit=" GB" />
                </StatusIslandCard>
                <StatusIslandNavRow label="Requests" detail="2 running" href="#/requests" onClick={onNav} />
            </StatusIsland>
        </div>
    );
}

const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 200)); });

describe("StatusIsland", () => {
    it("renders nothing while closed and a labelled non-modal dialog while open", async () => {
        const user = userEvent.setup();
        render(<Host />);
        expect(screen.queryByRole("dialog")).toBeNull();
        await user.click(screen.getByText("trigger"));
        const dialog = await screen.findByRole("dialog", { name: "Engine status" });
        expect(dialog).toHaveAttribute("aria-modal", "false");
        expect(dialog).toHaveAttribute("data-yunui", "status-island");
        expect(screen.getByText("Qwen")).toBeTruthy();
        expect(screen.getByRole("link", { name: /Requests/ })).toHaveAttribute("href", "#/requests");
    });

    it("closes on Escape and returns focus to the trigger", async () => {
        const user = userEvent.setup();
        render(<Host />);
        await user.click(screen.getByText("trigger"));
        await screen.findByRole("dialog");
        await user.keyboard("{Escape}");
        await flush();
        expect(screen.queryByRole("dialog")).toBeNull();
        expect(document.activeElement).toBe(screen.getByText("trigger"));
    });

    it("closes on an outside press but not on a press inside or on the trigger", async () => {
        const user = userEvent.setup();
        render(<Host />);
        await user.click(screen.getByText("trigger"));
        await screen.findByRole("dialog");
        await user.click(screen.getByText("Memory"));
        expect(screen.getByRole("dialog")).toBeTruthy();
        await user.click(screen.getByText("outside"));
        await flush();
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("traps Tab inside the card", async () => {
        const user = userEvent.setup();
        render(<Host />);
        await user.click(screen.getByText("trigger"));
        const dialog = await screen.findByRole("dialog");
        await flush();
        for (let i = 0; i < 6; i++) {
            await user.tab();
            expect(dialog.contains(document.activeElement)).toBe(true);
        }
    });

    it("hands the nav row click to the host", async () => {
        const user = userEvent.setup();
        const onNav = vi.fn();
        render(<Host onNav={onNav} />);
        await user.click(screen.getByText("trigger"));
        await user.click(await screen.findByRole("link", { name: /Requests/ }));
        expect(onNav).toHaveBeenCalledTimes(1);
    });

    it("uses the phone placement and swipes down to close on narrow screens", async () => {
        Object.defineProperty(window, "innerWidth", { value: 390, configurable: true });
        const user = userEvent.setup();
        render(<Host />);
        await user.click(screen.getByText("trigger"));
        const dialog = await screen.findByRole("dialog");
        expect(dialog).toHaveAttribute("data-placement", "phone");
        expect(dialog.style.left).toBe("12px");
        expect(dialog.style.right).toBe("12px");
        const grip = dialog.querySelector("[data-island-drag]") as HTMLElement;
        fireEvent.pointerDown(grip, { pointerId: 1, clientY: 100 });
        fireEvent.pointerMove(grip, { pointerId: 1, clientY: 130 });
        fireEvent.pointerUp(grip, { pointerId: 1, clientY: 130 });
        expect(screen.getByRole("dialog")).toBeTruthy();
        fireEvent.pointerDown(grip, { pointerId: 2, clientY: 100 });
        fireEvent.pointerMove(grip, { pointerId: 2, clientY: 200 });
        fireEvent.pointerUp(grip, { pointerId: 2, clientY: 200 });
        await flush();
        expect(screen.queryByRole("dialog")).toBeNull();
        Object.defineProperty(window, "innerWidth", { value: 1024, configurable: true });
    });
});

describe("StatusIsland details", () => {
    it("draws a scrim on phones only", async () => {
        const user = userEvent.setup();
        Object.defineProperty(window, "innerWidth", { value: 390, configurable: true });
        const phone = render(<Host />);
        await user.click(screen.getByText("trigger"));
        await screen.findByRole("dialog");
        expect(document.querySelector('[data-yunui="status-island-scrim"]')).not.toBeNull();
        phone.unmount();
        Object.defineProperty(window, "innerWidth", { value: 1024, configurable: true });
        render(<Host />);
        await user.click(screen.getByText("trigger"));
        await screen.findByRole("dialog");
        expect(document.querySelector('[data-yunui="status-island-scrim"]')).toBeNull();
    });

    it("groups nav rows into one card and keeps the unit small and muted", () => {
        const { container } = render(
            <div>
                <StatusIslandNavGroup>
                    <StatusIslandNavRow label="A" href="#a" />
                    <StatusIslandNavRow label="B" href="#b" />
                </StatusIslandNavGroup>
                <StatusIslandMetric label="Speed" value="53" unit="tok/s" />
            </div>,
        );
        const group = container.querySelector("[data-island-group]")!;
        expect(group.querySelectorAll("a")).toHaveLength(2);
        expect(group.querySelector("a")!.className).not.toContain("bg-(--bg-elevated)");
        const unit = container.querySelector('[data-slot="unit"]')!;
        expect(unit.className).toContain("text-xs");
        expect(unit.className).toContain("text-muted-foreground");
        expect(unit.previousSibling?.textContent).toBe("53");
    });
});
