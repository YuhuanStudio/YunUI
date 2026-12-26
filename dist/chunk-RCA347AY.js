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
        "transition-[border-color] duration-(--dur-fast) ease-(--ease-standard) hover:border-edge motion-reduce:transition-none",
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
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 break-words", children: [
          icon && /* @__PURE__ */ jsx("div", { className: "mb-3 text-foreground [&_svg]:size-4", children: icon }),
          /* @__PURE__ */ jsx("div", { className: "mb-1 text-sm font-semibold text-foreground", children: title }),
          /* @__PURE__ */ jsx("div", { className: "text-ui leading-relaxed text-muted-foreground", children: description })
        ] })
      ]
    }
  );
};

export { BentoCard, BentoGrid };
//# sourceMappingURL=chunk-RCA347AY.js.map
//# sourceMappingURL=chunk-RCA347AY.js.map