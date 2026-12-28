import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import {
    DisclosureCard,
    DetailRow,
    DetailList,
    Figure,
    WorkspaceLayout,
    GroupLabel,
    BoundedText,
    boundedMessage,
    collapseRepeatedMessage,
    HoverRow,
} from "../patterns";
import { EmptyState } from "../primitives";
import { TimeSeriesChart } from "../primitives/time-series-chart";

describe("DisclosureCard", () => {
    it("shows the summary only while collapsed", () => {
        render(<DisclosureCard title="Devices" summary="MacBook mic to YunAudio"><p>body</p></DisclosureCard>);
        expect(screen.getByText("MacBook mic to YunAudio")).toBeTruthy();
        const trigger = screen.getByRole("button");
        expect(trigger.getAttribute("aria-expanded")).toBe("false");
        fireEvent.click(trigger);
        expect(trigger.getAttribute("aria-expanded")).toBe("true");
        expect(screen.queryByText("MacBook mic to YunAudio")).toBeNull();
        expect(screen.getByText("body")).toBeTruthy();
        fireEvent.click(trigger);
        expect(screen.getByText("MacBook mic to YunAudio")).toBeTruthy();
    });
    it("supports defaultOpen, control and onOpenChange", () => {
        const seen: boolean[] = [];
        const { rerender } = render(<DisclosureCard title="t" summary="s" open onOpenChange={(o) => seen.push(o)}>b</DisclosureCard>);
        expect(screen.queryByText("s")).toBeNull();
        fireEvent.click(screen.getByRole("button"));
        expect(seen).toEqual([false]);
        // controlled: stays open until the host says otherwise
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("true");
        rerender(<DisclosureCard title="t" summary="s" open={false}>b</DisclosureCard>);
        expect(screen.getByText("s")).toBeTruthy();
    });
    it("turns the chevron over when open", () => {
        const { container } = render(<DisclosureCard title="t" defaultOpen={false}>b</DisclosureCard>);
        expect(container.querySelector("svg")!.getAttribute("class")).not.toContain("rotate-180");
        fireEvent.click(screen.getByRole("button"));
        expect(container.querySelector("svg")!.getAttribute("class")).toContain("rotate-180");
    });
});

describe("DetailRow / DetailList / Figure", () => {
    it("renders caption and mono value with the full text as tooltip, clamped to 3 lines", () => {
        render(<DetailList ariaLabel="Request"><DetailRow label="id" value="req_0123456789" /></DetailList>);
        const value = screen.getByText("req_0123456789");
        expect(value.tagName).toBe("DD");
        expect(value.getAttribute("title")).toBe("req_0123456789");
        expect(value.className).toContain("tabular-nums");
        expect(value.style.webkitLineClamp).toBe("3");
        expect(screen.getByLabelText("Request").tagName).toBe("DL");
    });
    it("tones the value and honors maxLines, mono and explicit title", () => {
        render(<DetailRow label="state" value={<b>bad</b>} tone="error" mono={false} maxLines={1} title="full" />);
        const dd = screen.getByText("bad").parentElement!;
        expect(dd.style.color).toBe("var(--error)");
        expect(dd.className).not.toContain("font-mono");
        expect(dd.style.webkitLineClamp).toBe("1");
        expect(dd.getAttribute("title")).toBe("full");
    });
    it("Figure sets caption, mono value and unit", () => {
        render(<Figure label="Throughput" value="80.4" unit="tok/s" />);
        expect(screen.getByText("80.4").className).toContain("font-mono");
        expect(screen.getByText("tok/s").className).toContain("text-2xs");
    });
});

describe("WorkspaceLayout / GroupLabel", () => {
    it("fixes the inspector column and keeps the list flexible, with no rules", () => {
        const { container } = render(<WorkspaceLayout list={<p>list</p>} detail={<p>detail</p>} detailWidth={400} detailLabel="Inspector" />);
        const root = container.firstChild as HTMLElement;
        expect(root.style.getPropertyValue("--workspace-detail-width")).toBe("400px");
        expect(root.className).toContain("gap-4");
        expect(root.innerHTML).not.toMatch(/border/);
        const aside = screen.getByLabelText("Inspector");
        expect(aside.className).toContain("xl:w-(--workspace-detail-width)");
        expect(aside.className).toContain("hidden");
    });
    it("stackDetail keeps the inspector visible below xl", () => {
        render(<WorkspaceLayout list="l" detail="d" stackDetail detailLabel="i" />);
        expect(screen.getByLabelText("i").className).not.toContain("hidden");
    });
    it("GroupLabel uses the .text-label style with description and action", () => {
        render(<GroupLabel title="Clean up" description="Takes out what should not be there" action={<button>Refresh</button>} />);
        expect(screen.getByText("Clean up").className).toContain("text-label");
        expect(screen.getByText("Takes out what should not be there")).toBeTruthy();
        expect(screen.getByRole("button", { name: "Refresh" })).toBeTruthy();
    });
});

describe("bounded message", () => {
    it("collapses an exact repetition of a sentence", () => {
        const s = "Audio device not found.";
        expect(collapseRepeatedMessage([s, s, s, s].join(" "))).toBe(s);
    });
    it("never merges different messages or unterminated repeats", () => {
        expect(collapseRepeatedMessage("Disk full. Network down.")).toBe("Disk full. Network down.");
        expect(collapseRepeatedMessage("retry retry retry")).toBe("retry retry retry");
        expect(collapseRepeatedMessage("A b. A b. A c.")).toBe("A b. A b. A c.");
        expect(collapseRepeatedMessage("  one two.  one two. ")).toBe("one two.");
        expect(collapseRepeatedMessage("   ")).toBe("");
    });
    it("handles CJK terminators", () => {
        expect(collapseRepeatedMessage("找不到裝置。 找不到裝置。")).toBe("找不到裝置。");
    });
    it("clamps lines and keeps the full text as tooltip", () => {
        const full = "Failed. Failed. Failed.";
        const b = boundedMessage(full, 2);
        expect(b.text).toBe("Failed.");
        expect(b.title).toBe(full);
        expect(b.style.WebkitLineClamp).toBe(2);
        expect(boundedMessage("x", 0).style.WebkitLineClamp).toBe(1);
        render(<BoundedText text={full} />);
        const el = screen.getByText("Failed.");
        expect(el.getAttribute("title")).toBe(full);
        expect(el.style.webkitLineClamp).toBe("3");
    });
});

describe("HoverRow", () => {
    it("is a div by default and a real button with onClick", () => {
        const { rerender } = render(<HoverRow>row</HoverRow>);
        expect(screen.getByText("row").tagName).toBe("DIV");
        expect(screen.getByText("row").className).toContain("hover:bg-hover");
        let clicks = 0;
        rerender(<HoverRow onClick={() => { clicks += 1; }}>row</HoverRow>);
        const b = screen.getByRole("button");
        expect(b.getAttribute("type")).toBe("button");
        fireEvent.click(b);
        expect(clicks).toBe(1);
    });
});

describe("EmptyState sizes", () => {
    it("default is a section message with a heading; inline is one quiet line for a pane", () => {
        const { container, rerender } = render(<EmptyState title="Nothing" description="d" />);
        expect(container.querySelector("[data-size=section]")).not.toBeNull();
        expect(screen.getByRole("heading", { name: "Nothing" })).toBeTruthy();
        rerender(<EmptyState size="inline" icon={<svg />} title="No requests yet" />);
        expect(container.querySelector("[data-size=panel]")!.className).toContain("[--state-width:28rem]");
        expect(container.querySelector("[aria-hidden]")).not.toBeNull();
        expect(screen.queryByRole("heading")).toBeNull();
    });
});

describe("TimeSeriesChart idle", () => {
    const data = [{ x: 0, values: { a: 1 } }, { x: 1, values: { a: 2 } }];
    const series = [{ key: "a", label: "A" }];
    it("is off by default", () => {
        const { container } = render(<TimeSeriesChart data={data} series={series} ariaLabel="c" />);
        expect(container.querySelector("[data-idle]")).toBeNull();
        expect(container.querySelector("[data-idle-rule]")).toBeNull();
    });
    it("dims the plot to 35% and draws two hairline rules at thirds", () => {
        const { container } = render(<TimeSeriesChart data={data} series={series} ariaLabel="c" idle />);
        expect((container.querySelector("svg[data-idle]") as SVGElement).style.opacity).toBe("0.35");
        const rules = container.querySelectorAll("[data-idle-rule]");
        expect(rules).toHaveLength(2);
        expect(rules[0]!.getAttribute("stroke")).toBe("var(--border-hairline)");
    });
});
