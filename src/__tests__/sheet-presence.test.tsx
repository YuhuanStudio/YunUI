import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { Sheet } from "../primitives/sheet";
import { AnimatedNumber } from "../primitives/animated-number";

afterEach(() => vi.useRealTimers());

describe("Sheet presence without a motion library", () => {
    it("slides in on open and stays mounted until the exit transition has run", () => {
        vi.useFakeTimers();
        const { rerender } = render(<Sheet open={false} onClose={() => {}} title="T">body</Sheet>);
        expect(screen.queryByRole("dialog")).toBeNull();
        rerender(<Sheet open onClose={() => {}} title="T">body</Sheet>);
        act(() => { vi.advanceTimersByTime(50); });
        const dialog = screen.getByRole("dialog");
        expect(dialog.getAttribute("data-state")).toBe("open");
        rerender(<Sheet open={false} onClose={() => {}} title="T">body</Sheet>);
        expect(screen.getByRole("dialog").getAttribute("data-state")).toBe("closed");
        act(() => { vi.advanceTimersByTime(250); });
        expect(screen.queryByRole("dialog")).toBeNull();
    });
});

describe("AnimatedNumber without a motion library", () => {
    it("counts up and settles on the exact value", () => {
        vi.useFakeTimers();
        render(<AnimatedNumber value={80} immediate={false} />);
        act(() => { vi.advanceTimersByTime(2000); });
        expect(screen.getByText("80")).toBeTruthy();
    });
});

describe("main entry stays light", () => {
    it("the main sources never import framer-motion (it lives in the motion entry)", () => {
        for (const f of ["../primitives/sheet.tsx", "../primitives/animated-number.tsx", "../primitives/index.tsx", "../ai/model-select.tsx"]) {
            expect(readFileSync(new URL(f, import.meta.url).pathname, "utf8")).not.toMatch(/from "framer-motion"/);
        }
    });
});

describe("Sheet card layout", () => {
    const base = { open: true, onClose: () => {} };
    it("renders title, description, close and a sticky footer", () => {
        render(<Sheet {...base} title="T" description="D" footer={<button>Go</button>}>body</Sheet>);
        const dialog = screen.getByRole("dialog");
        expect(screen.getByText("D")).toBeTruthy();
        expect(dialog.querySelector("[data-sheet-footer]")?.textContent).toBe("Go");
        expect(dialog.querySelector("[data-sheet-grabber]")).not.toBeNull();
        expect(screen.getByLabelText("Close")).toBeTruthy();
    });
    it("is a bottom card on phones and an inset floating card from sm, motion tokens, no blur", () => {
        render(<Sheet {...base} title="T">body</Sheet>);
        const cls = screen.getByRole("dialog").className;
        for (const c of ["bottom-2", "inset-x-2", "sm:right-3", "sm:inset-y-3", "rounded-2xl", "duration-(--dur-base)", "ease-(--ease-in)", "motion-reduce:transition-none"]) expect(cls).toContain(c);
        expect(cls).not.toContain("backdrop-blur");
    });
    it("swipe down past 80px closes; a short drag does not", () => {
        const onClose = vi.fn();
        render(<Sheet open onClose={onClose} title="T">body</Sheet>);
        const handle = screen.getByRole("dialog").querySelector("[data-sheet-grabber]")!.parentElement!;
        const ev = (t: string, y: number) => handle.dispatchEvent(new MouseEvent(t, { bubbles: true, clientY: y }) as never);
        const pe = (t: string, y: number) => { const e = new Event(t, { bubbles: true }) as any; e.clientY = y; e.pointerType = "touch"; e.pointerId = 1; handle.dispatchEvent(e); };
        void ev;
        pe("pointerdown", 100); pe("pointermove", 140); pe("pointerup", 140);
        expect(onClose).not.toHaveBeenCalled();
        pe("pointerdown", 100); pe("pointermove", 220); pe("pointerup", 220);
        expect(onClose).toHaveBeenCalledTimes(1);
    });
});

describe("floating surfaces are solid (no translucent blur over the scrim)", () => {
    it("popover, dropdown and modal panels use the solid popover fill; scrims do not blur", () => {
        for (const f of ["../primitives/popover.tsx", "../primitives/modal/Modal.tsx", "../primitives/index.tsx", "../primitives/modal/ConfirmModal.tsx", "../primitives/modal/ConfirmCloseDialog.tsx"]) {
            const src = readFileSync(new URL(f, import.meta.url).pathname, "utf8");
            expect(src, f).not.toMatch(/bg-popover\/85/);
            expect(src, f).not.toMatch(/bg-black\/\d+ backdrop-blur/);
        }
    });
});
