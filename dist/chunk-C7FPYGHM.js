"use client";
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from './chunk-BNRDXEMR.js';
import { cn } from './chunk-B6TUHL4I.js';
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
          "border border-hairline bg-muted px-2 text-2xs font-medium leading-none",
          "text-soft transition-colors hover:border-border hover:bg-hover hover:text-foreground",
          "focus-ring",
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
          "bg-popover p-3 text-foreground shadow-raised"
        ),
        children: /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-start gap-2.5", children: [
          icon ? /* @__PURE__ */ jsx("span", { className: "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-tile", children: icon }) : null,
          /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2", children: [
              /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 text-xs font-semibold leading-snug", children: title }),
              onOpen ? /* @__PURE__ */ jsx(ExternalLink, { "aria-hidden": true, className: "mt-0.5 h-3 w-3 shrink-0 text-muted-foreground" }) : null
            ] }),
            meta ? /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-2xs text-muted-foreground", children: meta }) : null,
            description ? /* @__PURE__ */ jsx("p", { className: "mt-2 line-clamp-4 text-2xs font-normal leading-relaxed text-soft", children: description }) : null
          ] })
        ] })
      }
    )
  ] }) });
}

export { InlineCitation };
//# sourceMappingURL=chunk-C7FPYGHM.js.map
//# sourceMappingURL=chunk-C7FPYGHM.js.map