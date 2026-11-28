import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EmptyValue } from "../primitives/empty-value";

describe("EmptyValue", () => {
  it("shows the reason, never a dash, with the long explanation as the tooltip", () => {
    render(<EmptyValue label="No cold prefill yet" why="Every request so far was served from the prefix cache." />);
    const el = screen.getByText("No cold prefill yet");
    expect(el).toHaveAttribute("title", "Every request so far was served from the prefix cache.");
    expect(el.textContent).not.toMatch(/^[-—–]$/);
  });
  it("uses the label as the tooltip when no explanation is given, and is muted", () => {
    render(<EmptyValue label="Not measured yet" className="text-xs" />);
    const el = screen.getByText("Not measured yet");
    expect(el).toHaveAttribute("title", "Not measured yet");
    expect(el.className).toContain("text-muted-foreground");
    expect(el.className).toContain("text-xs");
  });
});
