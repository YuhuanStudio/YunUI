import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "../primitives/button";
import { IconButton } from "../primitives/icon-button";
import { Picker } from "../primitives/picker";

const options = [{ value: "eu", label: "Europe", description: "Frankfurt, lowest delay" }];

describe("44px for a finger", () => {
  it("IconButton lg and Button icon-lg", () => {
    render(<><IconButton size="lg" label="Add" icon={<i />} tooltip={false} /><Button size="icon-lg" aria-label="More">+</Button></>);
    expect(screen.getByRole("button", { name: "Add" })).toHaveClass("h-11", "w-11");
    expect(screen.getByRole("button", { name: "More" })).toHaveClass("h-11", "w-11");
  });
});

describe("Picker, shut", () => {
  it("says the description only when asked", () => {
    const { rerender } = render(<Picker value="eu" options={options} onChange={() => {}} />);
    expect(screen.queryByText("Frankfurt, lowest delay")).toBeNull();
    rerender(<Picker value="eu" options={options} onChange={() => {}} showDescription />);
    expect(screen.getByRole("button")).toHaveTextContent("Europe" + "Frankfurt, lowest delay");
  });

  it("shows a tooltip on focus when asked, and keeps the same button through opening", async () => {
    render(<Picker value="eu" options={options} onChange={() => {}} tooltip="Where requests run" />);
    const button = screen.getByRole("button");
    expect(button).toHaveAttribute("aria-description", "Where requests run");
    // the tooltip arrives apart from the picker
    await act(() => import("../primitives/picker-tip"));
    await act(async () => {});
    act(() => button.focus());
    expect((await screen.findAllByText("Where requests run")).length).toBeGreaterThan(0);
    fireEvent.click(button);
    await waitFor(() => expect(screen.queryByText("Where requests run")).toBeNull());
    expect(button.isConnected).toBe(true);
  });
});
