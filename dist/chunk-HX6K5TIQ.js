"use client";
import { jsx } from 'react/jsx-runtime';

// src/patterns/background-effects.tsx
function BackgroundEffects() {
  return /* @__PURE__ */ jsx("div", { "aria-hidden": "true", className: "absolute inset-0 -z-10 h-full w-full pointer-events-none select-none overflow-hidden bg-background", children: /* @__PURE__ */ jsx(
    "div",
    {
      className: "absolute inset-0 h-full w-full text-soft",
      style: {
        backgroundImage: `radial-gradient(currentColor 1px, transparent 1px)`,
        backgroundSize: "32px 32px",
        opacity: 0.12,
        maskImage: "radial-gradient(ellipse at center, black 40%, transparent 80%)",
        WebkitMaskImage: "radial-gradient(ellipse at center, black 40%, transparent 80%)"
      }
    }
  ) });
}

export { BackgroundEffects };
//# sourceMappingURL=chunk-HX6K5TIQ.js.map
//# sourceMappingURL=chunk-HX6K5TIQ.js.map