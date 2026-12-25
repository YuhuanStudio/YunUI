import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SettingRow } from "../patterns/setting-row";

describe("SettingRow", () => {
  it("lets the control decide by default: only a wide one goes under the title below sm", () => {
    render(<SettingRow title="Token" description="Sent as a bearer token" control={<input aria-label="token" />} />);
    const row = screen.getByText("Token").closest("[data-stack]")!;
    expect(row.getAttribute("data-stack")).toBe("auto");
    // side by side unless the selector for wide controls matches
    expect(row.className.split(" ")).not.toContain("flex-col");
    const wide = row.className.split(" ").find((c) => c.startsWith("max-sm:has-") && c.endsWith(":flex-col"))!;
    const selector = wide.slice("max-sm:has-[".length, -"]:flex-col".length).replaceAll("_", " ");
    expect(row.matches(`:has(${selector})`)).toBe(true);
  });

  it("keeps a switch or a button at the right without being told", () => {
    const { container } = render(
      <>
        <SettingRow title="A" control={<button type="button" role="switch" aria-checked="true">on</button>} />
        <SettingRow title="B" control={<input type="checkbox" aria-label="b" />} />
      </>,
    );
    for (const row of container.querySelectorAll("[data-stack]")) {
      const wide = row.className.split(" ").find((c) => c.startsWith("max-sm:has-") && c.endsWith(":flex-col"))!;
      expect(row.matches(`:has(${wide.slice("max-sm:has-[".length, -"]:flex-col".length).replaceAll("_", " ")})`)).toBe(false);
    }
  });

  it("stacks whatever the control with stack={true}", () => {
    render(<SettingRow stack title="Token" control={<button type="button">Change</button>} />);
    const row = screen.getByText("Token").closest("[data-stack]")!;
    expect(row.getAttribute("data-stack")).toBe("sm");
    expect(row.className).toContain("flex-col");
    expect(row.className).toContain("sm:flex-row");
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
