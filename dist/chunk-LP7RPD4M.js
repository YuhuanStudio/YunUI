"use client";
// src/lib/glide.ts
function glide(event) {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey) return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const root = document.documentElement;
  const was = root.style.scrollBehavior;
  root.style.scrollBehavior = "smooth";
  window.setTimeout(() => root.style.scrollBehavior = was, 0);
}

export { glide };
//# sourceMappingURL=chunk-LP7RPD4M.js.map
//# sourceMappingURL=chunk-LP7RPD4M.js.map