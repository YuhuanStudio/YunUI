import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ContextBreakdown, ContextMeter, UsageDialog, type ContextSegment } from "../ai";

const segments: ContextSegment[] = [
    { id: "messages", label: "Messages", tokens: 438_000 },
    { id: "memory", label: "Memory files", tokens: 3_000 },
    { id: "buffer", label: "Auto-compact buffer", tokens: 33_000, kind: "reserved" },
    { id: "mcp", label: "MCP tools", tokens: 20_000, kind: "deferred", items: [{ label: "search", tokens: 1_200 }, { label: "fetch" }] },
];

describe("ContextBreakdown", () => {
    it("reads the window, computes free space and keeps deferred out of the percentages", () => {
        render(<ContextBreakdown used={470_000} limit={1_000_000} segments={segments} />);
        expect(screen.getByText("Used 47%")).toBeTruthy();
        expect(screen.getByText("470.00K / 1.00M")).toBeTruthy();
        const free = screen.getByText("Free space").closest("li")!;
        expect(within(free).getByText("497.00K")).toBeTruthy();
        expect(within(screen.getByText("MCP tools").closest("li")!).getByText("—")).toBeTruthy();
        expect(screen.getByRole("img").getAttribute("aria-label")).toBe("Context: 47% used, Messages 43.8%, Memory files 0.3%");
    });

    it("draws a sliver for a tiny category", () => {
        render(<ContextBreakdown used={3_000} limit={1_000_000} segments={[{ id: "m", label: "Tiny", tokens: 3_000 }]} />);
        expect(document.querySelector<HTMLElement>('.yunui-bar-fill[title="Tiny"]')!.style.width).toBe("0.8%");
    });

    it("folds a category open and takes a host's words", () => {
        render(<ContextBreakdown used={1} limit={10} segments={segments} labels={{ freeSpace: "Libre" }} />);
        const button = screen.getByRole("button", { name: /MCP tools/ });
        expect(button.getAttribute("aria-expanded")).toBe("false");
        fireEvent.click(button);
        expect(button.getAttribute("aria-expanded")).toBe("true");
        expect(screen.getByText("search")).toBeTruthy();
        expect(screen.getByText("Libre")).toBeTruthy();
    });
});

describe("ContextMeter", () => {
    it.each([[47, "neutral"], [80, "warning"], [95, "error"]])("at %i%% is %s", (used, tone) => {
        render(<ContextMeter used={used} limit={100} segments={[]} />);
        expect(screen.getByRole("button", { name: `Context: ${used}% used` }).getAttribute("data-tone")).toBe(tone);
    });

    it("opens the breakdown and leads to the details", () => {
        const onOpenDetails = vi.fn();
        render(<ContextMeter used={47} limit={100} segments={[]} onOpenDetails={onOpenDetails} />);
        fireEvent.click(screen.getByRole("button", { name: "Context: 47% used" }));
        expect(screen.getByText("Used 47%")).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: "Usage details" }));
        expect(onOpenDetails).toHaveBeenCalledOnce();
        expect(screen.queryByText("Used 47%")).toBeNull();
    });
});

describe("UsageDialog", () => {
    it("shows only the sections and figures it was given", () => {
        render(<UsageDialog open onOpenChange={() => {}} totals={{ input: 1200, cost: null }} limits={[{ id: "5h", label: "5-hour", percent: 96, resets: "in 2 h" }]} />);
        expect(screen.getAllByRole("tab").map((t) => t.textContent)).toEqual(["Tokens", "Limits"]);
        expect(screen.getByText("Input")).toBeTruthy();
        expect(screen.queryByText("Output")).toBeNull();
        expect(screen.queryByText("Total")).toBeNull();
    });

    it("reads a plan limit and models", () => {
        const { rerender } = render(<UsageDialog open onOpenChange={() => {}} limits={[{ id: "5h", label: "5-hour", percent: 96, resets: "in 2 h" }]} />);
        expect(screen.queryByRole("tab")).toBeNull();
        expect(screen.getByText("96% used").closest("li")!.getAttribute("data-tone")).toBe("error");
        expect(screen.getByText("Resets in 2 h")).toBeTruthy();
        rerender(<UsageDialog open onOpenChange={() => {}} models={[{ id: "a", name: "Balanced", calls: 1, usd: 0.5 }]} />);
        expect(screen.getByText("1 call · $0.50")).toBeTruthy();
    });

    it("stacks history by day with a text alternative", () => {
        render(<UsageDialog open onOpenChange={() => {}} history={[{ id: "mon", label: "Mon", input: 1000, output: 500 }]} />);
        expect(screen.getByRole("img", { name: "Mon: Input 1.00K, Output 500" })).toBeTruthy();
        expect(screen.getByText("1.50K")).toBeTruthy();
    });
});
