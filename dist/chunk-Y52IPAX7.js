"use client";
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
        "group relative h-full overflow-hidden rounded-2xl border border-border bg-card p-4",
        "transition-[border-color] duration-(--dur-fast) ease-(--ease-standard) hover:border-edge motion-reduce:transition-none",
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
        /* @__PURE__ */ jsxs("div", { children: [
          icon && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "mb-3 inline-flex text-foreground [&_svg]:size-4", children: icon }),
          /* @__PURE__ */ jsx("h3", { className: "mb-1 break-words text-sm font-semibold", children: title }),
          description != null && /* @__PURE__ */ jsx("p", { className: "text-ui leading-relaxed text-muted-foreground", children: description }),
          children
        ] })
      ]
    }
  );
}

export { FeatureCard };
//# sourceMappingURL=chunk-Y52IPAX7.js.map
//# sourceMappingURL=chunk-Y52IPAX7.js.map