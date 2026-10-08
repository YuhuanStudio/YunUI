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
    it("the default is YunDesign's pill: elevated fill, full border, capsule, 6px dot carrying the tone", () => {
        const { container } = render(
            <StatusPillBar>
                <StatusPill label="Running" tone="success" />
            </StatusPillBar>
        );
        const item = screen.getByRole("listitem");
        expect(item.className).toContain("rounded-full");
        expect(item.className).toContain("border-border");
        expect(item.className).toContain("bg-(--bg-elevated)");
        const dot = container.querySelector("li > span[aria-hidden]") as HTMLElement;
        expect(dot.className).toContain("size-1.5");
        expect(dot.style.backgroundColor).toBe("var(--success)");
    });
    it("flat drops the capsule and the mono face", () => {
        render(
            <StatusPillBar>
                <StatusPill flat label="GPU" value="0%" />
            </StatusPillBar>
        );
        const item = screen.getByRole("listitem");
        expect(item.className).not.toContain("border");
        expect(item.hasAttribute("data-flat")).toBe(true);
        expect(screen.getByText("0%").className).not.toContain("font-mono");
    });
});
