import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Heatmap } from "../primitives/distribution-charts";
import { TraceTimeline } from "../patterns/trace-timeline";

describe("what redraws", () => {
  it("hovering a heatmap cell draws the readout and no cell", () => {
    const format = vi.fn((v: number) => `v${v}`);
    render(<Heatmap ariaLabel="h" rows={["a", "b"]} columns={["c", "d"]} data={[[1, 2], [3, 4]]} formatValue={format} />);
    format.mockClear();
    fireEvent.mouseEnter(screen.getByRole("gridcell", { name: "b, d: v4" }));
    expect(screen.getByText("b · d: v4")).toBeInTheDocument();
    expect(format).toHaveBeenCalledTimes(1);
  });

  it("moving between spans of one lane leaves the other lanes alone", () => {
    const format = vi.fn((t: number) => `${t}ms`);
    const tracks = [{ id: "a", label: "A" }, { id: "b", label: "B" }];
    const spans = [
      { id: "1", track: "a", start: 0, end: 10, label: "one" },
      { id: "2", track: "a", start: 20, end: 30, label: "two" },
      { id: "3", track: "b", start: 3, end: 97, label: "three" },
    ];
    render(<TraceTimeline label="t" tracks={tracks} spans={spans} formatTime={format} />);
    const one = screen.getByRole("button", { name: /^one/ });
    act(() => one.focus());
    format.mockClear();
    fireEvent.keyDown(one, { key: "ArrowRight" });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /^two/ }));
    // the axis labels and the legend may be written again, the untouched lane's span may not
    expect(format.mock.calls.flat()).not.toContain(97);
  });
});
