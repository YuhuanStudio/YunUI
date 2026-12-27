"use client";
import { prefersReducedMotion } from './chunk-LDSQY7D7.js';
import { holdTransitions } from './chunk-YQZMSOMH.js';
import { useCallback } from 'react';
import { flushSync } from 'react-dom';

async function runViewTransition(update, kind = "page") {
  const doc = typeof document === "undefined" ? void 0 : document;
  if (kind === "theme" && doc) holdTransitions();
  const start = doc?.startViewTransition;
  if (kind === "theme" || !doc || typeof start !== "function" || prefersReducedMotion()) {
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
//# sourceMappingURL=chunk-SBLPLZDO.js.map
//# sourceMappingURL=chunk-SBLPLZDO.js.map