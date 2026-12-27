"use client";
import { prefersReducedMotion } from './chunk-LDSQY7D7.js';

// src/primitives/tree-motion.ts
var MS = 160;
var EASE = "cubic-bezier(0, 0, 0.2, 1)";
var rowsOf = (list) => Array.from(list.querySelectorAll("[role=treeitem]"));
function shiftOf(node) {
  if (!node.style.transform && !node.getAnimations?.().length) return 0;
  const matrix = /matrix(3d)?\((.+)\)/.exec(getComputedStyle(node).transform);
  return matrix ? Number(matrix[2].split(",")[matrix[1] ? 13 : 5]) : 0;
}
function glide(node, from, to) {
  node.getAnimations?.().forEach((animation) => animation.cancel());
  node.style.transform = to ? `translateY(${to}px)` : "";
  if (prefersReducedMotion() || Math.abs(from - to) < 0.5) return;
  node.animate?.([{ transform: `translateY(${from}px)` }, { transform: `translateY(${to}px)` }], { duration: MS, easing: EASE });
}
function wipe(node, from, to, coming) {
  if (prefersReducedMotion()) return;
  const margin = coming ? 0.08 : -0.08;
  const [start, end] = [Math.min(1, Math.max(0, from + margin)), Math.min(1, Math.max(0, to + margin))];
  const whole = "inset(0 0 0% 0)";
  const none = "inset(0 0 100% 0)";
  const [first, last] = coming ? [none, whole] : [whole, none];
  node.animate?.([{ clipPath: first, offset: 0 }, { clipPath: first, offset: start }, { clipPath: last, offset: end }, { clipPath: last, offset: 1 }], { duration: MS, easing: EASE, fill: "forwards" });
}
function runs(items) {
  const out = [];
  let start = 0;
  items.sort((a, b) => a.index - b.index);
  for (let i = 1; i <= items.length; i++) {
    if (i < items.length && items[i].index === items[i - 1].index + 1) continue;
    for (let n = start; n < i; n++) out.push({ ...items[n], k: n - start, length: i - start });
    start = i;
  }
  return out;
}
function leave(list, gone, height) {
  if (prefersReducedMotion() || !gone.length) return;
  const far = (list.parentElement?.clientHeight || 600) + height;
  for (const { item, index, k, length } of runs(gone.map(({ node, index: index2 }) => ({ index: index2, item: node })))) {
    const way = Math.min(length * height, far);
    if (k * height >= way) continue;
    const ghost = item.cloneNode(true);
    for (const name of ["role", "data-id", "tabindex", "aria-selected", "aria-expanded", "data-moving"]) ghost.removeAttribute(name);
    ghost.setAttribute("aria-hidden", "true");
    ghost.style.cssText += `;position:absolute;inset-inline:0;top:${index * height}px;pointer-events:none;transform:none`;
    list.append(ghost);
    wipe(ghost, 1 - (k + 1) * height / way, 1 - k * height / way, false);
    window.setTimeout(() => ghost.remove(), MS);
  }
}
function settle(list, tops, at, height, shift = () => 0) {
  if (!tops.size) return;
  const far = (list.parentElement?.clientHeight || 600) + height;
  const come = [];
  for (const node of rowsOf(list)) {
    const id = node.dataset.id;
    const index = at.get(id);
    if (index === void 0) continue;
    const to = shift(id);
    const seen = tops.get(id);
    if (seen === void 0) {
      glide(node, to, to);
      come.push({ index, item: node });
    } else glide(node, Math.max(-far, Math.min(far, seen - index * height)), to);
  }
  for (const { item, k, length } of runs(come)) {
    const way = Math.min(length * height, far);
    wipe(item, k * height / way, (k + 1) * height / way, true);
  }
}

export { EASE, MS, glide, leave, rowsOf, settle, shiftOf };
//# sourceMappingURL=chunk-KYDBWVBD.js.map
//# sourceMappingURL=chunk-KYDBWVBD.js.map