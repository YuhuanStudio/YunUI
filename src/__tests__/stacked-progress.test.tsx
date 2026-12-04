import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { StackedProgress, stackedFractions } from "../primitives/stacked-progress";

describe("StackedProgress", () => {
    it("lays segments out left to right against the total and never passes the end", () => {
        expect(stackedFractions([{ value: 2000 }, { value: 1000 }], 4000)).toEqual([0.5, 0.25]);
        expect(stackedFractions([{ value: 3000 }, { value: 3000 }], 4000)).toEqual([0.75, 0.25]);
        expect(stackedFractions([{ value: -5 }, { value: Number.NaN }], 100)).toEqual([0, 0]);
        expect(stackedFractions([{ value: 5 }], 0)).toEqual([0]);
    });

    it("renders a cached segment in its own tone before the computed one and names them in the tooltip", () => {
        render(
            <StackedProgress
                label="Prefill"
                total={4000}
                valueText="2,000 cached + 1,000 computed of 4,000"
                segments={[
                    { value: 2000, tone: "info", label: "Cache hit 2,000 tokens" },
                    { value: 1000, tone: "accent", label: "Computed 1,000 tokens" },
                ]}
            />,
        );
        const bar = screen.getByRole("progressbar", { name: "Prefill" });
        expect(bar).toHaveAttribute("aria-valuenow", "75");
        expect(bar).toHaveAttribute("title", "Cache hit 2,000 tokens · Computed 1,000 tokens");
        const segs = Array.from(bar.querySelectorAll("span"));
        expect(segs.map((s) => s.getAttribute("data-tone"))).toEqual(["info", "accent"]);
        expect(segs[0].style.width).toBe("50%");
        expect(segs[1].style.width).toBe("25%");
    });

    it("an all-cached or empty bar draws only what exists", () => {
        const { container } = render(<StackedProgress label="x" total={100} segments={[{ value: 0, tone: "info" }, { value: 0, tone: "accent" }]} />);
        expect(container.querySelectorAll("span")).toHaveLength(0);
    });
});
