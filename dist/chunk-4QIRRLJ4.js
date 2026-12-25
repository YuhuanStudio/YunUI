"use client";
import { cn } from './chunk-HB7CGNBN.js';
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
        "group relative h-full overflow-hidden rounded-2xl border border-border bg-card/50 p-8 shadow-sm backdrop-blur-xl",
        "transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) hover:-translate-y-1 hover:shadow-xl",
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
            className: "pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-foreground/5 blur-3xl opacity-0 transition-opacity duration-(--dur-slow) group-hover:opacity-100"
          }
        ),
        /* @__PURE__ */ jsxs("div", { className: "relative", children: [
          icon && /* @__PURE__ */ jsx("div", { className: "feature-icon mb-5 transition-transform duration-(--dur-base) group-hover:scale-105", children: icon }),
          /* @__PURE__ */ jsx("h3", { className: "heading-md mb-3", children: title }),
          description != null && /* @__PURE__ */ jsx("p", { className: "text-body leading-relaxed", children: description }),
          children
        ] })
      ]
    }
  );
}

export { FeatureCard };
//# sourceMappingURL=chunk-4QIRRLJ4.js.map
//# sourceMappingURL=chunk-4QIRRLJ4.js.map