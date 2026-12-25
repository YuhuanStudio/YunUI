"use client";
import { prefersReducedMotion } from './chunk-BOTAN3QO.js';

// src/lib/glide.ts
function glide(event) {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey) return;
  if (prefersReducedMotion()) return;
  const root = document.documentElement;
  const was = root.style.scrollBehavior;
  root.style.scrollBehavior = "smooth";
  window.setTimeout(() => root.style.scrollBehavior = was, 0);
}

export { glide };
//# sourceMappingURL=chunk-5CFPMJDA.js.map
//# sourceMappingURL=chunk-5CFPMJDA.js.map