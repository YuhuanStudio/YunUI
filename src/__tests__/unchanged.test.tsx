import { describe, expect, it } from "vitest";
import { sameData, sameNode } from "../lib/unchanged";

describe("comparing what a row draws from", () => {
  it("takes equal data and elements for the same, and a new function for a change", () => {
    const go = () => {};
    expect(sameNode({ label: "A", icon: <img src="/a.png" alt="" />, onClick: go }, { label: "A", icon: <img src="/a.png" alt="" />, onClick: go })).toBe(true);
    expect(sameNode({ icon: <img src="/a.png" alt="" /> }, { icon: <img src="/b.png" alt="" /> })).toBe(false);
    expect(sameNode({ onClick: () => {} }, { onClick: () => {} })).toBe(false);
    expect(sameNode({ at: new Date(1) }, { at: new Date(1) })).toBe(false);
  });

  it("ends on data that contains itself", () => {
    const loop = () => { const node: Record<string, unknown> = { a: 1 }; node.self = node; return node; };
    expect(sameNode(loop(), loop())).toBe(false);
    expect(sameData(loop(), loop())).toBe(false);
  });
});
