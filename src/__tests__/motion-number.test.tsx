import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MotionNumber } from "../primitives/motion-number";
import { runViewTransition } from "../lib/view-transition";

describe("MotionNumber", () => {
    it("exposes the formatted value as text and rolls one column per digit", () => {
        const { container } = render(<MotionNumber value={1234.5} decimals={1} suffix=" ms" />);
        expect(screen.getByText("1234.5 ms")).toBeInTheDocument();
        expect(container.querySelectorAll(".yunui-mn-col")).toHaveLength(5);
        expect(container.textContent).toBe("1234.5 ms");
        const digits = [...container.querySelectorAll<HTMLElement>(".yunui-mn-strip")].map((e) => e.style.getPropertyValue("--mn-digit"));
        expect(digits).toEqual(["1", "2", "3", "4", "5"]);
    });
    it("keeps the same column elements when only the digits change (no entrance on a poll)", () => {
        const { container, rerender } = render(<MotionNumber value={199} />);
        const before = [...container.querySelectorAll(".yunui-mn-col")];
        rerender(<MotionNumber value={200} />);
        const after = [...container.querySelectorAll(".yunui-mn-col")];
        expect(after).toHaveLength(3);
        after.forEach((el, i) => expect(el).toBe(before[i]));
    });
    it("does not mark a column as rolling on first paint", () => {
        const { container } = render(<MotionNumber value={42} />);
        expect(container.querySelectorAll('[data-rolling="true"]')).toHaveLength(0);
    });
});

describe("runViewTransition", () => {
    it("runs the update directly when the API is missing", async () => {
        let ran = false;
        await runViewTransition(() => {
            ran = true;
        });
        expect(ran).toBe(true);
        expect(document.documentElement.dataset.yunuiVt).toBeUndefined();
    });
    it("wraps the update in startViewTransition and clears the marker afterwards", async () => {
        const doc = document as unknown as { startViewTransition?: unknown };
        let seen: string | undefined;
        doc.startViewTransition = (cb: () => void) => {
            seen = document.documentElement.dataset.yunuiVt;
            cb();
            return { finished: Promise.resolve() };
        };
        let ran = 0;
        await runViewTransition(() => {
            ran++;
        }, "page");
        expect(ran).toBe(1);
        expect(seen).toBe("page");
        expect(document.documentElement.dataset.yunuiVt).toBeUndefined();
        // a theme changes at once: no fade of the page
        seen = undefined;
        await runViewTransition(() => {
            ran++;
        }, "theme");
        delete doc.startViewTransition;
        expect(ran).toBe(2);
        expect(seen).toBeUndefined();
    });
});
