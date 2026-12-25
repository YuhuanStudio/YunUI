import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NavItem } from "../primitives/nav-item";
import { SettingsShell } from "../patterns/settings-shell";

describe("NavItem running and action", () => {
  it("draws nothing extra without them", () => {
    const { container } = render(<NavItem label="Chat" />);
    expect(container.firstElementChild?.tagName).toBe("BUTTON");
    expect(container.querySelector("[data-running]")).toBeNull();
    expect(screen.getByRole("button")).not.toHaveAttribute("aria-busy");
  });

  it("breathes the line, says so, and marks the row busy", () => {
    const { container } = render(<NavItem label="Chat" running runningLabel="回覆中" />);
    expect(container.querySelector(".nav-state-indicator")).toHaveAttribute("data-running", "true");
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("回覆中")).toHaveClass("sr-only");
  });

  it("puts the action beside the row, never inside it, and keeps the two apart", async () => {
    const open = vi.fn();
    const remove = vi.fn();
    const { container } = render(<NavItem label="Trip" onClick={open} action={<button type="button" onClick={remove}>Delete</button>} />);
    expect(container.querySelector("button button")).toBeNull();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(remove).toHaveBeenCalledOnce();
    expect(open).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Trip" }));
    expect(open).toHaveBeenCalledOnce();
  });
});

describe("SettingsShell close and foot", () => {
  const shell = { header: "Settings", value: "a", onValueChange: () => {}, groups: [{ key: "g", items: [{ key: "a", label: "A" }] }] };

  it("has neither unless asked", () => {
    render(<SettingsShell {...shell}>x</SettingsShell>);
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    expect(screen.queryByText("v1")).toBeNull();
  });

  it("closes from the side list and the phone head, with the host's name for it, and keeps the foot on both", async () => {
    const close = vi.fn();
    render(<SettingsShell {...shell} onClose={close} closeLabel="關閉" footer={<span>v1</span>}>x</SettingsShell>);
    const buttons = screen.getAllByRole("button", { name: "關閉" });
    expect(buttons).toHaveLength(2); // one is displayed at a time, by width
    await userEvent.setup().click(buttons[0]!);
    expect(close).toHaveBeenCalledOnce();
    expect(screen.getAllByText("v1")).toHaveLength(2);
  });
});
