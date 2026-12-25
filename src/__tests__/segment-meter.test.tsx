import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

import { SegmentMeter, meterPosition, segmentBand } from "../primitives/segment-meter";

describe("meterPosition", () => {
    it("is the identity on the linear curve and clamps", () => {
        expect(meterPosition(0.4)).toBe(0.4);
        expect(meterPosition(-1)).toBe(0);
        expect(meterPosition(2)).toBe(1);
        expect(meterPosition(Number.NaN)).toBe(0);
    });
    it("broadcast: top 20 dB take half the bar, the 40 below the other half", () => {
        expect(meterPosition(1, "broadcast")).toBeCloseTo(1);
        expect(meterPosition(0.1, "broadcast")).toBeCloseTo(0.5); // -20 dB
        expect(meterPosition(0.001, "broadcast")).toBeCloseTo(0); // -60 dB
        // a healthy -11 dB signal is well short of the clip end, unlike the pure dB scale
        const healthy = 10 ** (-11 / 20);
        expect(meterPosition(healthy, "broadcast")).toBeCloseTo(0.725, 2);
        expect(meterPosition(healthy, "log")).toBeCloseTo(49 / 60, 5);
        expect(meterPosition(healthy, "broadcast")).toBeLessThan(meterPosition(healthy, "log"));
    });
});

describe("segmentBand", () => {
    it("with defaults on 24 segments: one danger, two warning, the rest normal", () => {
        const bands = Array.from({ length: 24 }, (_, i) => segmentBand(i, 24, 0.9, 0.96));
        expect(bands.filter((b) => b === "danger")).toHaveLength(1);
        expect(bands.filter((b) => b === "warning")).toHaveLength(2);
        expect(bands[23]).toBe("danger");
        expect(bands[21]).toBe("warning");
        expect(bands[20]).toBe("tone");
    });
    it("null turns a band off", () => {
        expect(segmentBand(23, 24, null, null)).toBe("tone");
    });
});

describe("SegmentMeter", () => {
    it("is a meter with an accessible reading", () => {
        render(<SegmentMeter label="Metal memory" value={0.25} valueText="16 / 64 GB" />);
        const meter = screen.getByRole("meter", { name: "Metal memory" });
        expect(meter.getAttribute("aria-valuenow")).toBe("25");
        expect(meter.getAttribute("aria-valuetext")).toBe("16 / 64 GB");
        expect(meter.children).toHaveLength(24);
        expect(meter.querySelectorAll("[data-lit]")).toHaveLength(6);
    });
    it("draws the peak hold only where nothing is lit, at reduced opacity", () => {
        const { container } = render(<SegmentMeter label="m" value={0.25} hold={0.75} />);
        const held = container.querySelectorAll("[data-hold]");
        expect(held).toHaveLength(1);
        expect((held[0] as HTMLElement).style.opacity).toBe("0.45");
        expect(Array.from(container.querySelector("[role=meter]")!.children).indexOf(held[0]!)).toBe(18);
    });
    it("full scale lights the headroom bands with warning and error hues", () => {
        const { container } = render(<SegmentMeter label="m" value={1} />);
        const cells = Array.from(container.querySelector("[role=meter]")!.children) as HTMLElement[];
        expect(cells[23]!.style.backgroundColor).toContain("--error");
        expect(cells[22]!.style.backgroundColor).toContain("--warning");
        expect(cells[0]!.style.backgroundColor).toContain("--color-accent");
    });
    it("unlit cells use the elevated surface and the peak hold needs index > 0", () => {
        const { container } = render(<SegmentMeter label="m" value={0} hold={0} />);
        const cells = Array.from(container.querySelector("[role=meter]")!.children) as HTMLElement[];
        expect(cells.every((c) => c.style.backgroundColor.includes("--color-selected"))).toBe(true);
        expect(container.querySelector("[data-hold]")).toBeNull();
    });
});
