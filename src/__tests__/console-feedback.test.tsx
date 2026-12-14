import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Progress, SegmentedBar } from "../index";
import { GenerationStats } from "../chat";

describe("Progress indeterminate", () => {
  it("announces busy without a value", () => {
    render(<Progress indeterminate label="Loading model" />);
    const bar = screen.getByRole("progressbar", { name: "Loading model" });
    expect(bar).toHaveAttribute("aria-busy", "true");
    expect(bar).not.toHaveAttribute("aria-valuenow");
    expect(bar).toHaveAttribute("data-state", "indeterminate");
    expect(bar.querySelector(".yunui-progress-indeterminate")).not.toBeNull();
  });

  it("ignores value while indeterminate and stays determinate otherwise", () => {
    const { rerender } = render(<Progress indeterminate value={40} label="x" />);
    expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
    rerender(<Progress value={40} label="x" />);
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-valuenow", "40");
    expect(bar).not.toHaveAttribute("aria-busy");
  });
});

describe("GenerationStats", () => {
  it("rounds latency and ttft for display", () => {
    render(<GenerationStats latencyMs={144.89999999999998} ttftMs={31.4} />);
    expect(screen.getByText("145 ms")).toBeInTheDocument();
    expect(screen.getByText("TTFT 31 ms")).toBeInTheDocument();
    expect(document.body.textContent).not.toContain("144.8");
  });

  it("shows cached / prompt and honours labels", () => {
    render(
      <GenerationStats
        cachedTokens={1200}
        promptTokens={4096}
        ttftMs={50}
        labels={{ cached: "已快取", ttft: "首字" }}
      />,
    );
    expect(screen.getByText("1.20K / 4.10K 已快取")).toBeInTheDocument();
    expect(screen.getByText("首字 50 ms")).toBeInTheDocument();
  });

  it("shows a prompt chip alone and renders nothing when empty", () => {
    const { container, rerender } = render(<GenerationStats promptTokens={12} />);
    expect(screen.getByText("12 prompt")).toBeInTheDocument();
    rerender(<GenerationStats />);
    expect(container).toBeEmptyDOMElement();
  });

  it("keeps existing behaviour: derived tok/s", () => {
    render(<GenerationStats tokens={100} latencyMs={1000} />);
    expect(screen.getByText("100.0 tok/s")).toBeInTheDocument();
  });
});

describe("SegmentedBar marks", () => {
  it("places ticks proportionally and clamps", () => {
    const { container } = render(
      <SegmentedBar
        total={100}
        segments={[{ value: 40 }]}
        marks={[{ value: 75, label: "Soft" }, { value: 500, label: "Hard", tone: "error" }, { value: NaN }]}
      />,
    );
    const ticks = container.querySelectorAll<HTMLElement>("[data-bar-mark]");
    expect(ticks).toHaveLength(2);
    expect(ticks[0].style.left).toBe("75%");
    expect(ticks[1].style.left).toBe("100%");
    expect(ticks[0]).toHaveAttribute("aria-hidden", "true");
    expect(ticks[0]).toHaveAttribute("title", "Soft");
  });

  it("lists labelled marks in the legend", () => {
    render(
      <SegmentedBar
        total={64}
        legend
        formatValue={(v) => `${v} GB`}
        segments={[{ value: 20, label: "Active" }]}
        marks={[{ value: 48, label: "Peak" }]}
      />,
    );
    expect(screen.getByText("Peak")).toBeInTheDocument();
    expect(screen.getByText("48 GB")).toBeInTheDocument();
  });

  it("renders no marks by default", () => {
    const { container } = render(<SegmentedBar segments={[{ value: 1 }]} />);
    expect(container.querySelector("[data-bar-mark]")).toBeNull();
  });
});
