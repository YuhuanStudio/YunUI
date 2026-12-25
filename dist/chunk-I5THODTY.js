"use client";
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from './chunk-Z6BLWSE2.js';
import { cn } from './chunk-HB7CGNBN.js';
import { ExternalLink } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

function InlineCitation({
  label,
  title,
  meta,
  description,
  icon,
  onOpen,
  className
}) {
  return /* @__PURE__ */ jsx(TooltipProvider, { delayDuration: 180, children: /* @__PURE__ */ jsxs(Tooltip, { children: [
    /* @__PURE__ */ jsx(TooltipTrigger, { asChild: true, children: /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        "data-inline-citation": true,
        onClick: onOpen,
        className: cn(
          "mx-1 inline-flex h-6 max-w-40 translate-y-[1px] items-center gap-1 rounded-full",
          "border border-border/60 bg-muted/55 px-2 text-[11px] font-medium leading-none",
          "text-(--text-secondary) transition-colors hover:border-border hover:bg-muted hover:text-(--text-primary)",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
          className
        ),
        "aria-label": `${label}: ${title}${meta ? `, ${meta}` : ""}`,
        children: [
          icon ? /* @__PURE__ */ jsx("span", { className: "flex shrink-0 items-center", children: icon }) : null,
          /* @__PURE__ */ jsx("span", { className: "truncate", children: label })
        ]
      }
    ) }),
    /* @__PURE__ */ jsx(
      TooltipContent,
      {
        side: "top",
        align: "start",
        sideOffset: 8,
        className: cn(
          "w-[min(340px,calc(100vw-24px))] rounded-2xl border border-border",
          // shadow-lg shadow-black/5 is the house overlay drop; shadow-xl was
          // heavier than every other popover in the system.
          "bg-popover p-3 text-popover-foreground shadow-lg shadow-black/5"
        ),
        children: /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-start gap-2.5", children: [
          icon ? /* @__PURE__ */ jsx("span", { className: "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-tile", children: icon }) : null,
          /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2", children: [
              /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 text-xs font-semibold leading-snug", children: title }),
              onOpen ? /* @__PURE__ */ jsx(ExternalLink, { "aria-hidden": true, className: "mt-0.5 h-3 w-3 shrink-0 text-(--text-tertiary)" }) : null
            ] }),
            meta ? /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[10px] text-(--text-tertiary)", children: meta }) : null,
            description ? /* @__PURE__ */ jsx("p", { className: "mt-2 line-clamp-4 text-[11px] font-normal leading-relaxed text-(--text-secondary)", children: description }) : null
          ] })
        ] })
      }
    )
  ] }) });
}

export { InlineCitation };
//# sourceMappingURL=chunk-I5THODTY.js.map
//# sourceMappingURL=chunk-I5THODTY.js.map