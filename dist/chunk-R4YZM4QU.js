"use client";
// src/lib/name-when-cut.ts
function nameWhenCut(event) {
  const el = event.currentTarget;
  if (el.scrollWidth > el.clientWidth) el.title = el.textContent ?? "";
  else el.removeAttribute("title");
}

export { nameWhenCut };
//# sourceMappingURL=chunk-R4YZM4QU.js.map
//# sourceMappingURL=chunk-R4YZM4QU.js.map