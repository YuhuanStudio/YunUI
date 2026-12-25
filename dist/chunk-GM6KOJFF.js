"use client";
import { sourceChipClass, sourceChipActionClass } from './chunk-6FZK4YDE.js';
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from './chunk-TZZ5P65Y.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState } from 'react';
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
  const [open, setOpen] = useState(false);
  return /* @__PURE__ */ jsx(TooltipProvider, { delayDuration: 180, children: /* @__PURE__ */ jsxs(Tooltip, { open, onOpenChange: setOpen, children: [
    /* @__PURE__ */ jsx(TooltipTrigger, { asChild: true, children: /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        "data-inline-citation": true,
        onPointerDown: onOpen ? void 0 : (event) => event.preventDefault(),
        onClick: onOpen ?? ((event) => {
          event.preventDefault();
          setOpen(true);
        }),
        className: cn(sourceChipClass, sourceChipActionClass, "mx-1 max-w-40 align-middle", className),
        "aria-label": `${label}: ${title}${meta ? `, ${meta}` : ""}`,
        children: [
          icon ? /* @__PURE__ */ jsx("span", { className: "flex size-3 shrink-0 items-center justify-center overflow-hidden [&>*]:max-h-3 [&>*]:max-w-3", children: icon }) : null,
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
        className: "w-[min(340px,calc(100vw-24px))] rounded-2xl border border-border bg-popover p-3 text-foreground shadow-raised [overflow-wrap:anywhere]",
        children: /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-start gap-2", children: [
          icon ? /* @__PURE__ */ jsx("span", { className: "flex size-7 shrink-0 items-center justify-center rounded-lg bg-tile", children: icon }) : null,
          /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2", children: [
              /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 text-ui font-semibold leading-snug", children: title }),
              onOpen ? /* @__PURE__ */ jsx(ExternalLink, { "aria-hidden": true, className: "mt-0.5 size-3 shrink-0 text-muted-foreground" }) : null
            ] }),
            meta ? /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-2xs text-muted-foreground", children: meta }) : null,
            description ? /* @__PURE__ */ jsx("p", { className: "mt-2 line-clamp-4 text-xs font-normal leading-relaxed text-soft", children: description }) : null
          ] })
        ] })
      }
    )
  ] }) });
}

export { InlineCitation };
//# sourceMappingURL=chunk-GM6KOJFF.js.map
//# sourceMappingURL=chunk-GM6KOJFF.js.map