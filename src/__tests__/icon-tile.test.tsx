import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { IconTile } from "../primitives/icon-tile";

describe("IconTile", () => {
  it("is unnamed by default, 36 px, and takes px or a named step", () => {
    const { container } = render(<IconTile>x</IconTile>);
    const el = container.querySelector<HTMLElement>("[data-yunui=icon-tile]")!;
    expect(el.getAttribute("role")).toBeNull();
    expect(el.style.width).toBe("36px");
    expect(el.className).toContain("rounded-lg");
  });
  it("draws the small circle with a border", () => {
    const { container } = render(<IconTile size="sm" shape="circle" bordered>x</IconTile>);
    const el = container.querySelector<HTMLElement>("[data-yunui=icon-tile]")!;
    expect(el.style.width).toBe("28px");
    expect(el.className).toContain("rounded-full");
    expect(el.className).toContain("border");
  });
  it("is exposed when it carries a label", () => {
    render(<IconTile role="img" aria-label="Qwen">Q</IconTile>);
    const el = screen.getByRole("img", { name: "Qwen" });
    expect(el.getAttribute("aria-hidden")).toBeNull();
  });
  it("is the same component from the core and patterns entries", async () => {
    const patterns = await import("../patterns/brand-icons");
    expect(patterns.IconTile).toBe(IconTile);
  });
});
