"use client";
// src/primitives/tree-shape.ts
var ROW = 32;
var INDENT = 20;
var DEEPEST = 8;
var isFolder = (node) => node.children !== void 0 || !!node.hasChildren;
var drawn = /* @__PURE__ */ new Map();
function rails(mask) {
  let css = drawn.get(mask);
  if (css === void 0) {
    const pieces = [];
    for (let k = 0; k < DEEPEST; k++) if (mask & 1 << k) pieces.push(`linear-gradient(var(--rail), var(--rail)) calc(var(--row-x) + ${7 + k * INDENT}px) 0 / 1px 100% no-repeat`);
    drawn.set(mask, css = pieces.join(",") || "none");
  }
  return css;
}

export { DEEPEST, INDENT, ROW, isFolder, rails };
//# sourceMappingURL=chunk-XZQHODX5.js.map
//# sourceMappingURL=chunk-XZQHODX5.js.map