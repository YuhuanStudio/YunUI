import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SettingRow } from "../patterns/setting-row";

describe("SettingRow", () => {
  // Where the control goes is CSS by the row's own width (`.yunui-setting-row`); site/visual/host-gaps.spec.ts looks at it.
  const WIDE = ':has(input:not([type="checkbox"], [type="radio"]), textarea, select, [role="combobox"], [aria-haspopup="listbox"], [role="radiogroup"], [role="tablist"], [role="slider"])';
  const control = (row: Element) => row.querySelector("[data-setting-control]")!;

  it("lets the control decide by default: only a wide one goes under the title", () => {
    render(<SettingRow title="Token" description="Sent as a bearer token" control={<input aria-label="token" />} />);
    const row = screen.getByText("Token").closest("[data-stack]")!;
    expect(row.getAttribute("data-stack")).toBe("auto");
    expect(row.classList.contains("yunui-setting-row")).toBe(true);
    expect(control(row).matches(WIDE)).toBe(true);
  });

  it("keeps a switch or a checkbox at the right without being told", () => {
    const { container } = render(
      <>
        <SettingRow title="A" control={<button type="button" role="switch" aria-checked="true">on</button>} />
        <SettingRow title="B" control={<input type="checkbox" aria-label="b" />} />
      </>,
    );
    for (const row of container.querySelectorAll("[data-stack]")) expect(control(row).matches(WIDE)).toBe(false);
  });

  it("says stack={true} for the narrow row to act on", () => {
    render(<SettingRow stack title="Token" control={<button type="button">Change</button>} />);
    expect(screen.getByText("Token").closest("[data-stack]")!.getAttribute("data-stack")).toBe("sm");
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
