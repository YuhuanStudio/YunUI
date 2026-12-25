"use client";
import { IconTile } from './chunk-KDAOEK57.js';
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function FeatureCard({
  icon,
  title,
  description,
  delay,
  children,
  className,
  style,
  ...props
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "group relative h-full overflow-hidden rounded-2xl border border-border bg-card p-5",
        "transition-[border-color,transform] duration-(--dur-fast) ease-(--ease-standard) hover:-translate-y-1 hover:border-edge motion-reduce:transform-none motion-reduce:transition-none",
        delay != null && "animate-enter",
        className
      ),
      style: delay != null ? { animationDelay: `${delay}ms`, ...style } : style,
      ...props,
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            "aria-hidden": true,
            className: "pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-foreground/15 to-transparent"
          }
        ),
        /* @__PURE__ */ jsx(
          "div",
          {
            "aria-hidden": true,
            className: "pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-hover blur-3xl opacity-0 transition-opacity duration-(--dur-slow) group-hover:opacity-100"
          }
        ),
        /* @__PURE__ */ jsxs("div", { className: "relative", children: [
          icon && /* @__PURE__ */ jsx(IconTile, { size: 36, className: "mb-4 text-foreground transition-transform duration-(--dur-base) group-hover:scale-105 motion-reduce:transform-none", children: icon }),
          /* @__PURE__ */ jsx("h3", { className: "mb-1 break-words text-sm font-semibold", children: title }),
          description != null && /* @__PURE__ */ jsx("p", { className: "text-ui leading-relaxed text-muted-foreground", children: description }),
          children
        ] })
      ]
    }
  );
}

export { FeatureCard };
//# sourceMappingURL=chunk-L2ZDVKWB.js.map
//# sourceMappingURL=chunk-L2ZDVKWB.js.map