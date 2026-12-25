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
  chip = false,
  className,
  ...props
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-yunui": "membership-card",
      className: cn(
        "group @container relative mx-auto grid w-full max-w-md min-h-52 aspect-[1.586/1] rounded-2xl lg:mx-0",
        "bg-[linear-gradient(135deg,#33333b_0%,#1c1c21_42%,#17171b_70%,#25252c_100%)] text-white",
        // the hairline all round, the brighter top edge, and the shadow of a thing lying on the page
        "shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09),inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.3),0_16px_32px_-16px_rgba(0,0,0,0.45)]",
        "overflow-hidden select-none animate-enter",
        "transition-transform duration-(--dur-slow) hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className
      ),
      ...props,
      children: [
        /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_0%_0%,rgba(255,255,255,0.10),transparent_55%)]" }),
        /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "pointer-events-none absolute inset-x-8 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.45),transparent)]" }),
        /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "pointer-events-none absolute top-0 -left-1/3 h-full w-1/3 -skew-x-12 translate-x-[-200%] bg-[rgba(255,255,255,0.10)] blur-xl transition-transform duration-[900ms] ease-out group-hover:translate-x-[450%] motion-reduce:hidden" }),
        /* @__PURE__ */ jsxs("div", { className: "relative flex min-w-0 flex-col justify-between", children: [
          /* @__PURE__ */ jsxs("div", { className: "relative flex flex-1 flex-col justify-between gap-4 overflow-hidden px-5 py-5 sm:px-6 sm:pt-6", children: [
            watermark != null && // faint, off the right edge, under the badge and clear of the status; a narrow card has no room for it
            /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "pointer-events-none absolute -right-14 top-12 opacity-[0.05] @max-[22rem]:hidden", children: watermark }),
            /* @__PURE__ */ jsxs("div", { className: "relative flex items-start justify-between gap-3", children: [
              /* @__PURE__ */ jsx("span", { className: "min-w-0 break-words text-sm font-semibold tracking-tight", children: brand }),
              badge != null && /* @__PURE__ */ jsxs("span", { className: "inline-flex shrink-0 items-center gap-1 rounded-full border border-[rgba(255,255,255,0.15)] bg-[rgba(255,255,255,0.08)] px-2 py-0.5 text-2xs font-medium", children: [
                badge.icon,
                badge.label
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "relative flex items-end justify-between gap-4", children: [
              /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                label != null && /* @__PURE__ */ jsx("div", { className: "mb-1 text-2xs text-[rgba(255,255,255,0.65)]", children: label }),
                status != null && /* @__PURE__ */ jsx("div", { className: "break-words text-lg font-medium leading-tight", children: status })
              ] }),
              chip && /* @__PURE__ */ jsxs("svg", { "aria-hidden": true, viewBox: "0 0 36 28", className: "h-7 w-9 shrink-0 text-[rgba(255,255,255,0.45)]", fill: "none", stroke: "currentColor", children: [
                /* @__PURE__ */ jsx("rect", { x: "0.5", y: "0.5", width: "35", height: "27", rx: "5.5", fill: "currentColor", fillOpacity: "0.25" }),
                /* @__PURE__ */ jsx("path", { d: "M0 9.5h11a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3H0M36 9.5H25a3 3 0 0 0-3 3v3a3 3 0 0 0 3 3h11M14 12.5V0M22 12.5V0M14 15.5V28M22 15.5V28" })
              ] })
            ] })
          ] }),
          stats.length > 0 && /* @__PURE__ */ jsx("div", { className: "mx-5 flex flex-wrap items-end gap-x-6 gap-y-2 border-t border-[rgba(255,255,255,0.10)] pb-5 pt-3 sm:mx-6 sm:pb-6", children: stats.map((stat, i) => /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "text-base font-semibold leading-none tabular-nums", children: stat.value }),
            /* @__PURE__ */ jsx("div", { className: "mt-1 text-2xs text-[rgba(255,255,255,0.65)]", children: stat.label })
          ] }, i)) })
        ] })
      ]
    }
  );
}

export { MembershipCard };
//# sourceMappingURL=chunk-QSAHT7UN.js.map
//# sourceMappingURL=chunk-QSAHT7UN.js.map