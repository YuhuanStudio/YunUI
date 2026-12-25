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

export { rovingIndex };
//# sourceMappingURL=chunk-BEGIP3PN.js.map
//# sourceMappingURL=chunk-BEGIP3PN.js.map