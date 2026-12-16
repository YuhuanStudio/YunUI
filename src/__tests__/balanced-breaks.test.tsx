import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render } from "@testing-library/react";

import { balancedBreaks } from "../lib/balanced-breaks";
import { SegmentedSelect } from "../primitives/segmented-select";

describe("balancedBreaks", () => {
    const six = [60, 60, 60, 60, 60, 60];
    it("greedy packing leaves a lone sixth", () => {
        expect(balancedBreaks(six, 330, 4, false)).toEqual([[0, 1, 2, 3, 4], [5]]);
    });
    it("balanced splits three and three", () => {
        expect(balancedBreaks(six, 330, 4, true)).toEqual([[0, 1, 2], [3, 4, 5]]);
    });
    it("never uses more lines than greedy", () => {
        const widths = [200, 40, 40, 40, 200, 40];
        const greedy = balancedBreaks(widths, 300, 4, false);
        expect(balancedBreaks(widths, 300, 4, true).length).toBeLessThanOrEqual(greedy.length);
    });
    it("single line and empty input are untouched", () => {
        expect(balancedBreaks([50, 50], 400, 4, true)).toEqual([[0, 1]]);
        expect(balancedBreaks([], 400, 4, true)).toEqual([]);
    });
    it("an item wider than the line still gets its own line", () => {
        expect(balancedBreaks([500, 50], 300, 4, false)).toEqual([[0], [1]]);
    });
});

describe("SegmentedSelect wrap / fill", () => {
    const options = ["a", "b", "c", "d", "e", "f"].map((v) => ({ value: v, label: `tab ${v}` }));
    let spy: ReturnType<typeof vi.spyOn>;
    beforeEach(() => {
        // 60px per option, 330px container, as in the Swift story.
        spy = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
            const width = this.dataset.yunui === "segmented-select" ? 330 : this.parentElement?.dataset.yunui === "segmented-measure" ? 60 : 0;
            return { width, height: 0, top: 0, left: 0, right: width, bottom: 0, x: 0, y: 0, toJSON() {} } as DOMRect;
        });
    });
    afterEach(() => spy.mockRestore());

    it("default markup is unchanged (single wrapping flex row)", () => {
        const { container } = render(<SegmentedSelect options={options} value="a" onChange={() => {}} />);
        expect((container.firstChild as HTMLElement).className).toBe("flex gap-1 flex-wrap");
        expect(container.querySelector("[data-line]")).toBeNull();
    });
    it("wrap balances six options into 3 + 3", () => {
        const { container } = render(<SegmentedSelect options={options} value="a" onChange={() => {}} wrap />);
        const lines = container.querySelectorAll("[data-line]");
        expect(Array.from(lines).map((l) => l.querySelectorAll("button").length)).toEqual([3, 3]);
    });
    it("fill gives each line equal columns", () => {
        const { container } = render(<SegmentedSelect options={options} value="a" onChange={() => {}} fill />);
        const lines = container.querySelectorAll<HTMLElement>("[data-line]");
        expect(lines).toHaveLength(2);
        expect(lines[0]!.style.gridTemplateColumns).toBe("repeat(3, minmax(0, 1fr))");
    });
    it("keeps selection semantics", () => {
        const { container } = render(<SegmentedSelect options={options} value="c" onChange={() => {}} fill />);
        const pressed = container.querySelectorAll("button[aria-pressed=true]");
        expect(pressed).toHaveLength(1);
        expect(pressed[0]!.textContent).toBe("tab c");
    });
});
