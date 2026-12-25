"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useState } from 'react';
import { jsx, Fragment, jsxs } from 'react/jsx-runtime';

function SkeletonSwap({ ready, skeleton, children, className }) {
  const hadSkeleton = useRef(!ready);
  const [skeletonGone, setSkeletonGone] = useState(ready);
  if (!ready) {
    hadSkeleton.current = true;
    if (skeletonGone) setSkeletonGone(false);
  }
  if (!hadSkeleton.current) return /* @__PURE__ */ jsx(Fragment, { children });
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "skeleton-swap", "data-swap": ready ? "ready" : "loading", "aria-busy": !ready || void 0, className: cn("grid", className), children: [
    !skeletonGone && /* @__PURE__ */ jsx(
      "div",
      {
        "aria-hidden": "true",
        style: { gridArea: "1 / 1" },
        className: ready ? "motion-exit pointer-events-none" : void 0,
        onAnimationEnd: () => ready && setSkeletonGone(true),
        children: skeleton
      }
    ),
    ready && /* @__PURE__ */ jsx("div", { style: { gridArea: "1 / 1" }, className: "motion-enter min-w-0", children })
  ] });
}

export { SkeletonSwap };
//# sourceMappingURL=chunk-NQGZFE74.js.map
//# sourceMappingURL=chunk-NQGZFE74.js.map