"use client";
import { prefersReducedMotion } from './chunk-LDSQY7D7.js';
import { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var RING_RADIUS = 21;
var RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
function ReadingProgress({
  threshold = 600,
  bar = true,
  backToTop = true,
  labels,
  className = ""
}) {
  const [progress, setProgress] = useState(0);
  const [show, setShow] = useState(false);
  const backToTopLabel = labels?.backToTop ?? "Back to top";
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const scrolled = window.scrollY;
      const reach = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) setProgress(reach > 0 ? Math.min(100, scrolled / reach * 100) : 0);
      setShow(scrolled > threshold);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [threshold, bar]);
  if (!bar && !backToTop) return null;
  const interactive = backToTop;
  const Tag = interactive ? "button" : "div";
  return /* @__PURE__ */ jsxs(
    Tag,
    {
      ...interactive ? {
        type: "button",
        "aria-label": backToTopLabel,
        onClick: () => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" })
      } : { "aria-hidden": true },
      className: (
        // The floating-overlay surface: popover, hairline, the house shadow. With the ring, its track is the
        // hairline; a border as well drew two circles.
        "fixed bottom-6 right-6 z-50 grid size-9 place-items-center rounded-full pointer-coarse:size-11 bg-popover text-muted-foreground " + (bar ? "" : "border border-border ") + "shadow-raised transition-[color,background-color,border-color,opacity,transform,visibility] duration-(--dur-fast) ease-(--ease-standard) motion-reduce:transition-none " + (interactive ? "hover:text-foreground focus-ring " : "pointer-events-none ") + (show ? "translate-y-0 scale-100 opacity-100 " : "pointer-events-none invisible translate-y-3 scale-90 opacity-0 ") + className
      ),
      children: [
        bar && /* @__PURE__ */ jsxs(
          "svg",
          {
            viewBox: "1.5 1.5 45 45",
            className: "absolute inset-0 h-full w-full -rotate-90",
            "aria-hidden": "true",
            children: [
              /* @__PURE__ */ jsx(
                "circle",
                {
                  cx: "24",
                  cy: "24",
                  r: RING_RADIUS,
                  fill: "none",
                  strokeWidth: "2",
                  style: { stroke: "var(--color-border)" }
                }
              ),
              /* @__PURE__ */ jsx(
                "circle",
                {
                  cx: "24",
                  cy: "24",
                  r: RING_RADIUS,
                  fill: "none",
                  strokeWidth: "2.5",
                  strokeLinecap: "round",
                  className: "transition-[stroke-dashoffset] duration-(--dur-fast) ease-out",
                  style: { stroke: "var(--accent)" },
                  strokeDasharray: RING_CIRCUMFERENCE,
                  strokeDashoffset: RING_CIRCUMFERENCE * (1 - progress / 100)
                }
              )
            ]
          }
        ),
        backToTop && /* @__PURE__ */ jsx(ArrowUp, { size: 16, "aria-hidden": true, className: "relative" })
      ]
    }
  );
}

export { ReadingProgress };
//# sourceMappingURL=chunk-AH4HT3KE.js.map
//# sourceMappingURL=chunk-AH4HT3KE.js.map