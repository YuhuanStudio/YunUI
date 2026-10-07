import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

import { StatusPill, StatusPillBar } from "../patterns/status-pill";

describe("StatusPill", () => {
    it("renders label and mono value, tone as data attribute", () => {
        render(
            <StatusPillBar ariaLabel="Last request">
                <StatusPill label="TTFT" value="120 ms" tone="warning" />
            </StatusPillBar>
        );
        const item = screen.getByRole("listitem");
        expect(item.getAttribute("data-tone")).toBe("warning");
        expect(screen.getByText("120 ms").className).toContain("tabular-nums");
    });
    it("keeps help available to assistive tech", () => {
        render(
            <StatusPillBar>
                <StatusPill label="Clock" help="The clock lock dropped." />
            </StatusPillBar>
        );
        expect(screen.getByText("The clock lock dropped.").className).toContain("sr-only");
    });
    it("draws a dot unless disabled or replaced by an icon", () => {
        const { container, rerender } = render(<StatusPillBar><StatusPill label="a" /></StatusPillBar>);
        expect(container.querySelector("li > span[aria-hidden]")).not.toBeNull();
        rerender(<StatusPillBar><StatusPill label="a" dot={false} /></StatusPillBar>);
        expect(container.querySelector("li > span[aria-hidden]")).toBeNull();
        rerender(<StatusPillBar><StatusPill label="a" icon={<svg />} /></StatusPillBar>);
        expect(container.querySelector("li svg")).not.toBeNull();
    });
    it("bar renders nothing when empty and is a status region when live", () => {
        const { container, rerender } = render(<StatusPillBar>{[null, false]}</StatusPillBar>);
        expect(container.firstChild).toBeNull();
        rerender(<StatusPillBar live><StatusPill label="x" /></StatusPillBar>);
        expect(screen.getByRole("status")).toBeTruthy();
    });
});
