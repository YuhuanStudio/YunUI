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
        "@container relative mx-auto flex w-full max-w-md min-h-52 aspect-[1.586/1] flex-col justify-between gap-4 overflow-hidden rounded-2xl p-5 text-white select-none animate-enter sm:p-6 lg:mx-0",
        // the card is an object with a face of its own, the same graphite in every theme; a brighter top edge and a
        // design-ok: shadow lift it off the page, and both are part of that face
        "border border-white/12 bg-[linear-gradient(160deg,#2b2b32,#18181c_60%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_18px_36px_-18px_rgba(0,0,0,0.55)]",
        className
      ),
      ...props,
      children: [
        /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "pointer-events-none absolute inset-0 bg-[radial-gradient(110%_100%_at_8%_0%,color-mix(in_srgb,var(--brand-ink,var(--color-white))_22%,transparent),transparent_60%)]" }),
        watermark != null && // faint, off the right edge and clear of the words; a narrow card has no room for it
        /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "pointer-events-none absolute -right-14 top-12 opacity-[0.05] @max-[22rem]:hidden", children: watermark }),
        /* @__PURE__ */ jsxs("div", { className: "relative flex items-center justify-between gap-3", children: [
          /* @__PURE__ */ jsx("span", { className: "min-w-0 break-words text-sm font-semibold tracking-tight", children: brand }),
          badge != null && /* @__PURE__ */ jsxs("span", { className: "inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-white/70 [&>svg]:size-3.5", children: [
            badge.icon,
            badge.label
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "relative flex items-end justify-between gap-4", children: [
          /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
            label != null && /* @__PURE__ */ jsx("div", { className: "mb-1 text-2xs text-white/65", children: label }),
            status != null && /* @__PURE__ */ jsx("div", { className: "break-words text-lg font-medium leading-tight tracking-tight", children: status })
          ] }),
          chip && /* @__PURE__ */ jsxs("svg", { "aria-hidden": true, viewBox: "0 0 36 28", className: "h-7 w-9 shrink-0 text-white/45", fill: "none", stroke: "currentColor", children: [
            /* @__PURE__ */ jsx("rect", { x: "0.5", y: "0.5", width: "35", height: "27", rx: "5.5", fill: "currentColor", fillOpacity: "0.25" }),
            /* @__PURE__ */ jsx("path", { d: "M0 9.5h11a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3H0M36 9.5H25a3 3 0 0 0-3 3v3a3 3 0 0 0 3 3h11M14 12.5V0M22 12.5V0M14 15.5V28M22 15.5V28" })
          ] })
        ] }),
        stats.length > 0 && // the figures stand in equal columns, so they share their left edges with the words above
        /* @__PURE__ */ jsx("div", { className: "relative grid grid-cols-3 gap-3", children: stats.map((stat, i) => /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsx("div", { className: "text-base font-semibold leading-none tracking-tight tabular-nums", children: stat.value }),
          /* @__PURE__ */ jsx("div", { className: "mt-1 text-2xs text-white/65", children: stat.label })
        ] }, i)) })
      ]
    }
  );
}

export { MembershipCard };
//# sourceMappingURL=chunk-AFZFWEKM.js.map
//# sourceMappingURL=chunk-AFZFWEKM.js.map