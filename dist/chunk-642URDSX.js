"use client";
import { cn } from './chunk-HB7CGNBN.js';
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
        "relative isolate overflow-hidden rounded-3xl border border-border p-12 text-center md:p-16",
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
        eyebrow != null && /* @__PURE__ */ jsx("div", { className: cn("mb-4", enter), children: eyebrow }),
        /* @__PURE__ */ jsx("h2", { className: cn("heading-xl mb-4 text-balance", enter), children: title }),
        body != null && /* @__PURE__ */ jsx(
          "p",
          {
            className: cn("text-body mx-auto mb-8 max-w-xl text-lg text-pretty", enter),
            style: animate ? { animationDelay: "100ms" } : void 0,
            children: body
          }
        ),
        actions != null && /* @__PURE__ */ jsx(
          "div",
          {
            className: cn("flex flex-wrap items-center justify-center gap-3", enter),
            style: animate ? { animationDelay: "200ms" } : void 0,
            children: actions
          }
        )
      ]
    }
  );
}

export { CTASection };
//# sourceMappingURL=chunk-642URDSX.js.map
//# sourceMappingURL=chunk-642URDSX.js.map