"use client";
import { useCallback } from 'react';
import { flushSync } from 'react-dom';

// src/lib/view-transition.ts
async function runViewTransition(update, kind = "page") {
  const doc = typeof document === "undefined" ? void 0 : document;
  const start = doc?.startViewTransition;
  const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
  if (!doc || typeof start !== "function" || reduced) {
    if (kind === "theme" && doc) {
      doc.documentElement.dataset.yunuiVt = "theme";
      update();
      await new Promise((resolve) => requestAnimationFrame(() => resolve()));
      delete doc.documentElement.dataset.yunuiVt;
      return;
    }
    update();
    return;
  }
  const root = doc.documentElement;
  root.dataset.yunuiVt = kind;
  try {
    const transition = start.call(doc, () => {
      flushSync(update);
    });
    await transition.finished.catch(() => void 0);
  } finally {
    delete root.dataset.yunuiVt;
  }
}
function useViewTransition() {
  const start = useCallback((update, kind = "page") => runViewTransition(update, kind), []);
  return { start };
}

export { runViewTransition, useViewTransition };
//# sourceMappingURL=chunk-ZDLBI6LL.js.map
//# sourceMappingURL=chunk-ZDLBI6LL.js.map