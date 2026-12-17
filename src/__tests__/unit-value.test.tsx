import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { UnitValue } from "../primitives/unit-value";

describe("UnitValue", () => {
  it("draws the figure with a small muted unit after a space", () => {
    const { container } = render(<UnitValue value="3.3" unit="GB" />);
    expect(container.textContent).toBe("3.3 GB");
    expect(screen.getByText("GB").className).toContain("text-muted-foreground");
    expect(container.firstElementChild!.className).toContain("tabular-nums");
  });
  it("shows no unit span when there is no unit, and forwards span props", () => {
    const { container } = render(<UnitValue value="12" data-testid="v" className="font-medium" />);
    expect(container.textContent).toBe("12");
    const el = screen.getByTestId("v");
    expect(el.className).toContain("font-medium");
    expect(el.querySelector("span")).toBeNull();
  });
});
