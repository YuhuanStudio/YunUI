"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { jsx, jsxs } from 'react/jsx-runtime';

var BentoGrid = ({
  className,
  children
}) => {
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: cn(
        "grid grid-cols-1 md:grid-cols-3 gap-6 max-w-7xl mx-auto",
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
        "row-span-1 glass-card relative p-6 flex flex-col justify-between space-y-4 group/bento overflow-hidden",
        // The house hover, matching `.card-interactive`: a single-pixel
        // lift and one step up the shadow ramp. Content stays put —
        // sliding or scaling it (the stock bento-grid trick this card
        // used to carry) reads as jitter and matches nothing else here.
        // The richer glow treatment belongs to `FeatureCard`, which is a
        // faithful extraction of Yunxin's marketing tile; keeping it out
        // of here stops the two from competing.
        "transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) hover:-translate-y-px hover:shadow-md",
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
        /* @__PURE__ */ jsxs("div", { className: "relative", children: [
          /* @__PURE__ */ jsx("div", { className: "mb-2 text-[var(--text-primary)]", children: icon }),
          /* @__PURE__ */ jsx("div", { className: "font-semibold text-[var(--text-primary)] text-lg mb-2 mt-2", children: title }),
          /* @__PURE__ */ jsx("div", { className: "font-normal text-[var(--text-secondary)] text-sm leading-relaxed", children: description })
        ] })
      ]
    }
  );
};

export { BentoCard, BentoGrid };
//# sourceMappingURL=chunk-LLF2ULXL.js.map
//# sourceMappingURL=chunk-LLF2ULXL.js.map