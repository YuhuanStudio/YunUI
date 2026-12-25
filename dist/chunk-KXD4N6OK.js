"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsx, jsxs } from 'react/jsx-runtime';

var BentoGrid = ({
  className,
  children
}) => {
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: cn(
        "grid grid-cols-1 md:grid-cols-3 gap-4 max-w-7xl mx-auto",
        className
      ),
      children
    }
  );
};
var BentoCard = ({
  className,
  title,
  description,
  header,
  icon
}) => {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "row-span-1 relative flex min-w-0 flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-border bg-card p-4 group/bento",
        // The house hover, matching `.card-interactive`: a single-pixel
        // lift and one step up the shadow ramp. Content stays put —
        // sliding or scaling it (the stock bento-grid trick this card
        // used to carry) reads as jitter and matches nothing else here.
        // The richer glow treatment belongs to `FeatureCard`, which is a
        // faithful extraction of Yunxin's marketing tile; keeping it out
        // of here stops the two from competing.
        "transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) hover:-translate-y-px hover:shadow-raised",
        className
      ),
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            "aria-hidden": true,
            className: "pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-foreground/15 to-transparent"
          }
        ),
        header,
        /* @__PURE__ */ jsxs("div", { className: "relative min-w-0 break-words", children: [
          icon && /* @__PURE__ */ jsx("div", { className: "mb-3 text-foreground", children: icon }),
          /* @__PURE__ */ jsx("div", { className: "mb-1 text-base font-semibold text-foreground", children: title }),
          /* @__PURE__ */ jsx("div", { className: "text-ui leading-relaxed text-soft", children: description })
        ] })
      ]
    }
  );
};

export { BentoCard, BentoGrid };
//# sourceMappingURL=chunk-KXD4N6OK.js.map
//# sourceMappingURL=chunk-KXD4N6OK.js.map