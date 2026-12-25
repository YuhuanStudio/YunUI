"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function CTASection({
  title,
  body,
  actions,
  eyebrow,
  animate = true,
  className,
  ...props
}) {
  const enter = animate ? "animate-enter" : void 0;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        // `isolate` is load-bearing: the radial wash below is `-z-10`, and `relative`
        // alone is NOT a stacking context — without this the wash escapes to the
        // root and disappears the moment a consumer nests this in an opaque box.
        "relative isolate overflow-hidden rounded-2xl border border-border px-4 py-8 text-center sm:px-8 sm:py-10",
        className
      ),
      ...props,
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            "aria-hidden": true,
            className: "absolute inset-0 -z-10",
            style: {
              background: "radial-gradient(70% 120% at 50% 0%, var(--accent-subtle), transparent 70%)"
            }
          }
        ),
        eyebrow != null && /* @__PURE__ */ jsx("div", { className: cn("mb-3", enter), children: eyebrow }),
        /* @__PURE__ */ jsx("h2", { className: cn("heading-lg mb-2 break-words text-balance", enter), children: title }),
        body != null && /* @__PURE__ */ jsx(
          "p",
          {
            className: cn("mx-auto max-w-xl text-sm text-pretty text-muted-foreground", enter),
            style: animate ? { animationDelay: "100ms" } : void 0,
            children: body
          }
        ),
        actions != null && /* @__PURE__ */ jsx(
          "div",
          {
            className: cn("mt-5 flex flex-wrap items-center justify-center gap-2", enter),
            style: animate ? { animationDelay: "200ms" } : void 0,
            children: actions
          }
        )
      ]
    }
  );
}

export { CTASection };
//# sourceMappingURL=chunk-7FA4V3UO.js.map
//# sourceMappingURL=chunk-7FA4V3UO.js.map