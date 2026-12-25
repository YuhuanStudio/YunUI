"use client";
// src/lib/roving.ts
function rovingIndex(key, at, count, axis) {
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  const along = (x, y) => axis !== "vertical" && key === x || axis !== "horizontal" && key === y;
  if (along("ArrowRight", "ArrowDown")) return at < 0 ? 0 : (at + 1) % count;
  if (along("ArrowLeft", "ArrowUp")) return at <= 0 ? count - 1 : at - 1;
  return null;
}
function mirrorKey(key, direction) {
  if (direction !== "rtl") return key;
  return key === "ArrowLeft" ? "ArrowRight" : key === "ArrowRight" ? "ArrowLeft" : key;
}

export { mirrorKey, rovingIndex };
//# sourceMappingURL=chunk-7NZQUPSB.js.map
//# sourceMappingURL=chunk-7NZQUPSB.js.map