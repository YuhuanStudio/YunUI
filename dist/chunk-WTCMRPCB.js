"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function MembershipCard({
  brand,
  badge,
  watermark,
  label,
  status,
  stats = [],
  chip = true,
  className,
  ...props
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "group relative w-full max-w-md mx-auto lg:mx-0 aspect-[1.586/1] min-h-56 rounded-2xl",
        // The 80% ink of the original, mixed into the page instead of blurred through it.
        "bg-[color-mix(in_srgb,var(--color-foreground)_80%,var(--color-background))] border border-background/15 text-background",
        "shadow-raised overflow-hidden select-none animate-enter",
        "transition-transform duration-(--dur-slow) hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className
      ),
      ...props,
      children: [
        /* @__PURE__ */ jsx("div", { className: "absolute -top-1/3 -left-1/4 w-2/3 h-2/3 rounded-full bg-background/15 blur-3xl" }),
        /* @__PURE__ */ jsx("div", { className: "absolute -bottom-1/3 -right-1/4 w-1/2 h-2/3 rounded-full bg-background/8 blur-3xl" }),
        watermark != null && /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "absolute -right-8 -bottom-9 opacity-[0.06]", children: watermark }),
        /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute top-0 -left-1/3 h-full w-1/3 -skew-x-12 bg-background/15 blur-xl translate-x-[-200%] group-hover:translate-x-[450%] transition-transform duration-[900ms] ease-out motion-reduce:hidden" }),
        /* @__PURE__ */ jsxs("div", { className: "relative h-full flex flex-col justify-between p-6 sm:p-7", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
            brand != null && /* @__PURE__ */ jsx("span", { className: "text-sm font-semibold tracking-tight", children: brand }),
            badge != null && /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-background/15 text-2xs font-medium", children: [
              badge.icon,
              badge.label
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-end justify-between gap-4", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              label != null && /* @__PURE__ */ jsx("div", { className: "text-2xs uppercase tracking-[0.12em] opacity-80 mb-1", children: label }),
              status != null && /* @__PURE__ */ jsx("div", { className: "text-lg font-medium leading-tight", children: status })
            ] }),
            chip && /* @__PURE__ */ jsx("div", { className: "hidden sm:block w-9 h-7 rounded-md bg-background/15 border border-background/10 shrink-0" })
          ] }),
          stats.length > 0 && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-end gap-x-6 gap-y-2", children: stats.map((stat, i) => /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "text-base font-semibold tabular-nums leading-none", children: stat.value }),
            /* @__PURE__ */ jsx("div", { className: "text-2xs opacity-80 mt-1", children: stat.label })
          ] }, i)) })
        ] })
      ]
    }
  );
}

export { MembershipCard };
//# sourceMappingURL=chunk-WTCMRPCB.js.map
//# sourceMappingURL=chunk-WTCMRPCB.js.map