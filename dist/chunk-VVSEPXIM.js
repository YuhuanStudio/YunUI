"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function Eyebrow({ icon, children, className, ...props }) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "inline-flex items-center gap-2 rounded-full border border-(--accent-muted) bg-(--accent-subtle) px-3 py-1",
        className
      ),
      ...props,
      children: [
        icon,
        /* @__PURE__ */ jsx("span", { className: "text-xs font-medium", children })
      ]
    }
  );
}
function SectionHeading({
  badge,
  icon,
  title,
  subtitle,
  align = "center",
  animate = true,
  className,
  ...props
}) {
  const enter = animate ? "animate-enter" : void 0;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn("mb-16", align === "center" ? "text-center" : "text-left", className),
      ...props,
      children: [
        badge != null && /* @__PURE__ */ jsx(Eyebrow, { icon, className: cn("mb-4", enter), children: badge }),
        /* @__PURE__ */ jsx(
          "h2",
          {
            className: cn("heading-xl m-0 text-balance", enter),
            style: animate ? { animationDelay: "100ms" } : void 0,
            children: title
          }
        ),
        subtitle != null && /* @__PURE__ */ jsx(
          "p",
          {
            className: cn(
              "m-0 mt-3 text-base text-muted-foreground text-pretty",
              align === "center" && "mx-auto max-w-2xl",
              enter
            ),
            style: animate ? { animationDelay: "200ms" } : void 0,
            children: subtitle
          }
        )
      ]
    }
  );
}

export { Eyebrow, SectionHeading };
//# sourceMappingURL=chunk-VVSEPXIM.js.map
//# sourceMappingURL=chunk-VVSEPXIM.js.map