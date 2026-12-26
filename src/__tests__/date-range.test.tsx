import { fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { DatePicker, type DateRange } from "../primitives/date-picker";
import { formatTime, parseTime, snap, timeOf } from "../lib/time";

const open = () => fireEvent.click(screen.getByRole("button", { name: "when" }));
const day = (iso: string) => screen.getByRole("button", { name: new RegExp(`^${iso}`) });

function Range(props: { onChange?: (v: DateRange) => void; withTime?: boolean; start?: string; end?: string }) {
  const [value, setValue] = React.useState<DateRange>({ start: props.start ?? "", end: props.end ?? "" });
  return (
    <DatePicker mode="range" aria-label="when" locale="en-GB" withTime={props.withTime} minuteStep={15} value={value}
      onChange={(v) => { setValue(v); props.onChange?.(v); }}
      presets={[{ label: "Last 7 days", value: { start: "2026-11-01", end: "2026-11-07" } }]} />
  );
}

describe("DatePicker range", () => {
  it("previews from the first day and emits once both are picked, in order", () => {
    const onChange = vi.fn();
    render(<Range onChange={onChange} start="2026-12-01" end="2026-12-02" />);
    open();
    fireEvent.click(day("2026-12-10"));
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.pointerEnter(day("2026-12-06"));
    expect(day("2026-12-08").parentElement).toHaveAttribute("aria-selected", "true");
    fireEvent.click(day("2026-12-05"));
    expect(onChange).toHaveBeenCalledWith({ start: "2026-12-05", end: "2026-12-10" });
    expect(screen.queryByRole("grid")).toBeNull();
    expect(screen.getByRole("button", { name: "when" })).toHaveTextContent(/5\s?–\s?10 Dec 2026/);
  });

  it("takes a preset", async () => {
    const onChange = vi.fn();
    render(<Range onChange={onChange} />);
    open();
    fireEvent.click(await screen.findByRole("button", { name: "Last 7 days" }));
    expect(onChange).toHaveBeenCalledWith({ start: "2026-11-01", end: "2026-11-07" });
  });

  it("gives whole days their first and last step with a time, and reads typed times", async () => {
    const onChange = vi.fn();
    render(<Range withTime onChange={onChange} />);
    open();
    const first = screen.getAllByRole("button", { name: /^\d{4}-\d\d-12$/ })[0];
    const iso = first.getAttribute("aria-label")!;
    fireEvent.click(first);
    fireEvent.click(first);
    expect(onChange).toHaveBeenLastCalledWith({ start: `${iso}T00:00`, end: `${iso}T23:45` });
    const start = await screen.findByRole("textbox", { name: "Start time" });
    fireEvent.change(start, { target: { value: "930" } });
    fireEvent.keyDown(start, { key: "Enter" });
    expect(onChange).toHaveBeenLastCalledWith({ start: `${iso}T09:30`, end: `${iso}T23:45` });
    const end = screen.getByRole("textbox", { name: "End time" });
    fireEvent.change(end, { target: { value: "8" } });
    fireEvent.blur(end);
    expect(onChange).toHaveBeenLastCalledWith({ start: `${iso}T08:00`, end: `${iso}T08:00` });
    fireEvent.keyDown(end, { key: "ArrowUp" });
    expect(onChange).toHaveBeenLastCalledWith({ start: `${iso}T08:00`, end: `${iso}T08:15` });
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("grid")).toBeNull();
  });
});

describe("DatePicker with a time", () => {
  it("keeps the datetime-local format and stays open until Done", async () => {
    const onChange = vi.fn();
    render(<DatePicker aria-label="when" locale="en-US" withTime value="2026-12-03T14:05" onChange={onChange} max="2026-12-20T12:00" />);
    expect(screen.getByRole("button", { name: "when" })).toHaveTextContent(/Dec 3, 2026 2:05\sPM/);
    open();
    fireEvent.click(day("2026-12-09"));
    expect(onChange).toHaveBeenLastCalledWith("2026-12-09T14:05");
    fireEvent.click(day("2026-12-20"));
    expect(onChange).toHaveBeenLastCalledWith("2026-12-20T12:00");
    expect(screen.getByRole("grid")).toBeInTheDocument();
  });
});

describe("times", () => {
  it("reads the ways people type them", () => {
    for (const [text, minutes] of [["9", 540], ["09", 540], ["930", 570], ["0930", 570], ["21:30", 1290], ["9.30 pm", 1290], ["12am", 0], ["12 pm", 720], ["9：05", 545]] as const) expect(parseTime(text, "en"), text).toBe(minutes);
    expect(parseTime("下午9:30", "zh-TW")).toBe(1290);
    expect(parseTime(formatTime("21:30", "zh-CN", true), "zh-CN")).toBe(1290);
    for (const text of ["", "25", "9:75", "13 pm", "noon"]) expect(parseTime(text, "en"), text).toBeNull();
    expect(timeOf(snap(1439, 15))).toBe("23:45");
  });
});
