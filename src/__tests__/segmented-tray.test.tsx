import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Gauge } from "lucide-react";
import { SegmentedTray } from "../primitives/segmented-tray";

const options = [
  { value: "a", label: "Alpha", icon: Gauge },
  { value: "b", label: "Beta" },
];

describe("SegmentedTray", () => {
  it("renders one tab per option inside a labelled group, the value selected", () => {
    render(<SegmentedTray aria-label="Mode" options={options} value="b" onChange={() => {}} />);
    expect(screen.getByRole("tablist", { name: "Mode" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Beta" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tab", { name: "Alpha" }).getAttribute("aria-selected")).toBe("false");
  });
  it("does not point aria-controls at panels that are not rendered", () => {
    render(<SegmentedTray options={options} value="a" onChange={() => {}} />);
    for (const tab of screen.getAllByRole("tab")) expect(tab.getAttribute("aria-controls")).toBeNull();
  });
  it("reports the chosen value", async () => {
    const onChange = vi.fn();
    render(<SegmentedTray options={options} value="b" onChange={onChange} />);
    await userEvent.setup().click(screen.getByRole("tab", { name: "Alpha" }));
    expect(onChange).toHaveBeenCalledWith("a");
  });
  it("fills the row on a phone only when asked", () => {
    const { rerender } = render(<SegmentedTray options={options} value="a" onChange={() => {}} />);
    expect(screen.getByRole("tablist").className).not.toContain("max-sm:w-full");
    rerender(<SegmentedTray options={options} value="a" onChange={() => {}} fillOnPhone />);
    expect(screen.getByRole("tablist").className).toContain("max-sm:w-full");
    expect(screen.getByRole("tab", { name: "Alpha" }).className).toContain("max-sm:flex-1");
    void fireEvent;
  });
});
