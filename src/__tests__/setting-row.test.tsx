import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SettingRow } from "../patterns/setting-row";

describe("SettingRow", () => {
  it("stacks the control under the title below sm by default", () => {
    render(<SettingRow title="Token" description="Sent as a bearer token" control={<input aria-label="token" />} />);
    const row = screen.getByText("Token").closest("[data-stack]")!;
    expect(row.getAttribute("data-stack")).toBe("sm");
    expect(row.className).toContain("flex-col");
    expect(row.className).toContain("sm:flex-row");
    // The control may shrink on a phone and keeps its natural width from sm up.
    expect(screen.getByLabelText("token").parentElement!.className).toContain("min-w-0");
    expect(screen.getByLabelText("token").parentElement!.className).toContain("sm:shrink-0");
  });

  it("caps a stacked control at 60% of the row from sm up and lets its child shrink", () => {
    render(<SettingRow title="Token" control={<input aria-label="token" />} />);
    const cls = screen.getByLabelText("token").parentElement!.className;
    expect(cls).toContain("sm:max-w-[60%]");
    expect(cls).toContain("[&>*]:max-w-full");
  });

  it("keeps a small control inline when stack is false", () => {
    render(<SettingRow stack={false} title="Dark" control={<button>on</button>} />);
    const row = screen.getByText("Dark").closest("[data-stack]")!;
    expect(row.getAttribute("data-stack")).toBe("never");
    expect(row.className).not.toContain("flex-col");
    expect(screen.getByText("on").parentElement!.className).toContain("shrink-0");
  });

  it("renders without a control", () => {
    render(<SettingRow title="Only a title" />);
    expect(screen.getByText("Only a title")).toBeTruthy();
  });

  it("draws a divider by default and none with divider={false}", () => {
    const { rerender } = render(<SettingRow title="A" />);
    expect(screen.getByText("A").closest("[data-stack]")!.className).toContain("border-b");
    rerender(<SettingRow title="A" divider={false} />);
    expect(screen.getByText("A").closest("[data-stack]")!.className).not.toContain("border-b");
  });
});
