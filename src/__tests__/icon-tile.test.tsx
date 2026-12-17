import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { IconTile } from "../primitives/icon-tile";

describe("IconTile", () => {
  it("is decorative by default and sized by `size`", () => {
    const { container } = render(<IconTile>x</IconTile>);
    const el = container.querySelector("[data-yunui=icon-tile]")!;
    expect(el.getAttribute("aria-hidden")).toBe("true");
    expect(el.className).toContain("size-9");
    expect(el.className).toContain("rounded-lg");
  });
  it("draws the small circle with a border", () => {
    const { container } = render(<IconTile size="sm" shape="circle" bordered>x</IconTile>);
    const el = container.querySelector("[data-yunui=icon-tile]")!;
    expect(el.className).toContain("size-7");
    expect(el.className).toContain("rounded-full");
    expect(el.className).toContain("border");
  });
  it("is exposed when it carries a label", () => {
    render(<IconTile role="img" aria-label="Qwen">Q</IconTile>);
    const el = screen.getByRole("img", { name: "Qwen" });
    expect(el.getAttribute("aria-hidden")).toBeNull();
  });
});
