import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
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
            expect(readFileSync(fileURLToPath(new URL(f, import.meta.url)), "utf8")).not.toMatch(/from "framer-motion"/);
        }
    });
});
