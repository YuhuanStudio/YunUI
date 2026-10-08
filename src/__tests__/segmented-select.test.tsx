import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import { SegmentedSelect } from "../primitives/segmented-select";

const options = [
    { value: "7", label: "7d" },
    { value: "14", label: "14d" },
];

describe("SegmentedSelect tray variant", () => {
    it("draws one track with unbordered segments and reports the choice", () => {
        const onChange = vi.fn();
        const { container } = render(<SegmentedSelect variant="tray" options={options} value="7" onChange={onChange} />);
        const track = container.querySelector('[data-variant="tray"]')!;
        expect(track).toBeTruthy();
        expect(track.className).not.toMatch(/(^|\s)border(\s|$)/);
        for (const b of track.querySelectorAll("button")) expect(b.className).not.toMatch(/(^|\s)border(\s|$)/);
        expect(screen.getByRole("button", { name: "7d" }).getAttribute("aria-pressed")).toBe("true");
        fireEvent.click(screen.getByRole("button", { name: "14d" }));
        expect(onChange).toHaveBeenCalledWith("14");
    });
    it("the default stays the bordered pills", () => {
        const { container } = render(<SegmentedSelect options={options} value="7" onChange={() => {}} />);
        expect(container.querySelector('[data-variant="tray"]')).toBeNull();
    });
});
