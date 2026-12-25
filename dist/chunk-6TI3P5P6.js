"use client";
import { glide } from './chunk-LP7RPD4M.js';
import { cn } from './chunk-B6TUHL4I.js';
import { ChevronDown } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function MarketingHero({
  badge,
  title,
  subtitle,
  actions,
  facts,
  scrollToId,
  scrollLabel = "Scroll down",
  fullHeight = true,
  className,
  ...props
}) {
  return /* @__PURE__ */ jsxs(
    "section",
    {
      className: cn(
        // `isolate` is load-bearing: the radial wash below is `-z-10`, and `relative`
        // alone is NOT a stacking context, so the wash would escape to the root
        // and vanish behind any opaque ancestor a consumer wraps this in.
        "relative isolate flex flex-col items-center justify-center px-6 pt-32 pb-28",
        fullHeight && "min-h-dvh",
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
              background: "radial-gradient(60% 50% at 50% 30%, var(--accent-subtle), transparent 70%)"
            }
          }
        ),
        /* @__PURE__ */ jsxs("div", { className: "relative z-10 mx-auto w-full max-w-6xl text-center", children: [
          badge != null && /* @__PURE__ */ jsx("div", { className: "mb-8 animate-enter", children: badge }),
          /* @__PURE__ */ jsx(
            "h1",
            {
              className: "m-0 mb-4 animate-enter text-4xl font-bold tracking-tight text-balance break-words sm:text-5xl lg:text-6xl",
              style: { animationDelay: "100ms" },
              children: title
            }
          ),
          subtitle != null && /* @__PURE__ */ jsx(
            "p",
            {
              className: "mx-auto mb-8 max-w-2xl animate-enter text-base leading-relaxed text-pretty text-muted-foreground md:text-lg",
              style: { animationDelay: "300ms" },
              children: subtitle
            }
          ),
          actions != null && /* @__PURE__ */ jsx(
            "div",
            {
              className: "flex animate-enter flex-col items-center justify-center gap-3 sm:flex-row",
              style: { animationDelay: "400ms" },
              children: actions
            }
          ),
          facts && facts.length > 0 && /* @__PURE__ */ jsx(
            "div",
            {
              className: "mt-8 flex animate-enter flex-wrap items-center justify-center gap-2",
              style: { animationDelay: "500ms" },
              children: facts.map((fact, i) => /* @__PURE__ */ jsx(
                "span",
                {
                  className: "rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground",
                  children: fact
                },
                i
              ))
            }
          )
        ] }),
        scrollToId && /* @__PURE__ */ jsx(
          "a",
          {
            href: `#${scrollToId}`,
            onClick: glide,
            "aria-label": scrollLabel,
            className: "absolute bottom-6 left-1/2 z-10 flex size-9 -translate-x-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-hover hover:text-foreground focus-ring",
            children: /* @__PURE__ */ jsx(ChevronDown, { "aria-hidden": true, className: "size-5" })
          }
        )
      ]
    }
  );
}
function HeroAccent({ children }) {
  return /* @__PURE__ */ jsx("span", { className: "bg-linear-to-r from-foreground via-foreground to-muted-foreground bg-clip-text text-transparent", children });
}

export { HeroAccent, MarketingHero };
//# sourceMappingURL=chunk-6TI3P5P6.js.map
//# sourceMappingURL=chunk-6TI3P5P6.js.map