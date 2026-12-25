"use client";
import { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

// src/patterns/reading-progress.tsx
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
      setProgress(reach > 0 ? Math.min(100, scrolled / reach * 100) : 0);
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
  }, [threshold]);
  if (!bar && !backToTop) return null;
  const interactive = backToTop;
  const Tag = interactive ? "button" : "div";
  return /* @__PURE__ */ jsxs(
    Tag,
    {
      ...interactive ? {
        type: "button",
        "aria-label": backToTopLabel,
        onClick: () => window.scrollTo({ top: 0, behavior: "smooth" })
      } : { "aria-hidden": true },
      className: (
        // The canonical YunUI elevated-overlay surface (same recipe as menus &
        // dropdowns): translucent popover + backdrop blur, hairline border, the
        // house shadow and focus ring. House colour classes bridge to the token
        // system through @theme.
        "group fixed bottom-6 right-6 z-50 grid h-12 w-12 place-items-center rounded-full border border-border bg-popover text-muted-foreground shadow-lg shadow-black/5 transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) " + (interactive ? "hover:-translate-y-0.5 hover:bg-popover hover:text-foreground hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background " : "pointer-events-none ") + (show ? "translate-y-0 scale-100 opacity-100 " : "pointer-events-none translate-y-3 scale-90 opacity-0 ") + className
      ),
      children: [
        bar && /* @__PURE__ */ jsxs(
          "svg",
          {
            viewBox: "0 0 48 48",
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
                  style: { stroke: "var(--border)" }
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
        backToTop && /* @__PURE__ */ jsx(ArrowUp, { size: 17, strokeWidth: 2, className: "relative transition-transform duration-(--dur-base) group-hover:-translate-y-0.5" })
      ]
    }
  );
}

export { ReadingProgress };
//# sourceMappingURL=chunk-GQ5TP6SE.js.map
//# sourceMappingURL=chunk-GQ5TP6SE.js.map