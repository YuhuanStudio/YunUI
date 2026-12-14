import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Users } from "lucide-react";
import { StatCard } from "../patterns/stat-card";

describe("StatCard", () => {
  it("renders label and value (default layout)", () => {
    render(<StatCard label="Users" value="1,234" />);
    expect(screen.getByText("Users")).toBeInTheDocument();
    expect(screen.getByText("1,234")).toBeInTheDocument();
  });

  it("tones the value with the semantic color", () => {
    // `amber` is a legacy alias that now resolves to the `warning` token, so a
    // StatCard and an Alert reading the same severity render the same colour.
    render(<StatCard label="Pending" value="5" tone="amber" />);
    expect(screen.getByText("5").closest(".yunui-stat-value")!.className).toContain("text-warning");
  });

  it("accepts semantic tone names directly", () => {
    render(<StatCard label="Failed" value="2" tone="error" />);
    expect(screen.getByText("2").closest(".yunui-stat-value")!.className).toContain("text-error");
  });

  it("inline variant renders the compact `card p-4` row", () => {
    const { container } = render(<StatCard inline icon={Users} label="Total" value="9" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain("card");
    expect(root.className).toContain("p-4");
    expect(screen.getByText("Total")).toBeInTheDocument();
  });

  it("renders a trend percentage", () => {
    const { container } = render(
      <StatCard label="Requests" value="10" trend={{ value: 12.3, positive: true }} />
    );
    expect(container.textContent).toContain("12.3");
  });

  it("keeps the arrow on the direction and the tone neutral on request", () => {
    const { container } = render(
      <StatCard
        label="TTFT"
        value="5"
        icon={Users}
        trend={{ value: 164, positive: false, direction: "up", neutral: true, label: ">100%" }}
      />
    );
    expect(container.textContent).toContain(">100%");
    const trend = container.querySelector(".text-muted-foreground.text-xs.font-medium");
    expect(trend).not.toBeNull();
    expect(container.querySelector(".text-error")).toBeNull();
  });
});
