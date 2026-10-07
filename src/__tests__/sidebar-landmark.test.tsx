import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Sidebar } from "../patterns/sidebar";
import { TimeSeriesChart } from "../primitives/time-series-chart";

describe("Sidebar landmark", () => {
  it("is one nav landmark, not an aside with a nested nav", () => {
    const { container } = render(
      <Sidebar
        appName="Test"
        ariaLabel="Main"
        currentPath="/a"
        sections={[{ items: [{ label: "A", href: "/a" }] }]}
      />,
    );
    expect(container.querySelectorAll("nav")).toHaveLength(1);
    expect(container.querySelector("aside")).toBeNull();
    expect(container.querySelector("nav")?.getAttribute("aria-label")).toBe("Main");
    expect(container.querySelector("[role=navigation]")).toBeNull();
  });

  it("keeps aside for a complementary sidebar", () => {
    const { container } = render(
      <Sidebar appName="T" role="complementary" currentPath="/" sections={[{ items: [{ label: "A", href: "/a" }] }]} />,
    );
    expect(container.querySelector("aside")).not.toBeNull();
    expect(container.querySelectorAll("nav")).toHaveLength(1);
  });
});

describe("TimeSeriesChart collecting caption", () => {
  it("is plain text, not a live region", () => {
    const { container } = render(
      <TimeSeriesChart
        ariaLabel="c"
        data={[{ x: 1, values: { a: 1 } }]}
        series={[{ key: "a", label: "A" }]}
        minSamples={5}
        collectingLabel={(h, n) => `collecting ${h}/${n}`}
      />,
    );
    const note = container.querySelector('[data-yunui="time-series-collecting"]');
    expect(note?.textContent).toContain("collecting 1/5");
    expect(note?.getAttribute("role")).toBeNull();
  });
});
