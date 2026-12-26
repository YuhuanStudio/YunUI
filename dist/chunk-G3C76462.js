"use client";
import { sourceChipClass, sourceChipActionClass } from './chunk-NOF2NCO2.js';
import { HoverTip } from './chunk-RU5JU6AG.js';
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
  return /* @__PURE__ */ jsx(
    HoverTip,
    {
      delay: 180,
      describes: true,
      open,
      onOpenChange: setOpen,
      side: "top",
      align: "start",
      sideOffset: 8,
      className: "w-[min(340px,calc(100vw-24px))] rounded-2xl border border-border bg-popover p-3 text-foreground shadow-raised [overflow-wrap:anywhere]",
      content: /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-start gap-2", children: [
        icon ? /* @__PURE__ */ jsx("span", { className: "mt-0.5 flex size-4 shrink-0 items-center justify-center overflow-hidden text-muted-foreground [&>*]:max-h-4 [&>*]:max-w-4", children: icon }) : null,
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2", children: [
            /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 text-ui font-semibold leading-snug", children: title }),
            onOpen ? /* @__PURE__ */ jsx(ExternalLink, { "aria-hidden": true, className: "mt-0.5 size-3 shrink-0 text-muted-foreground" }) : null
          ] }),
          meta ? /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-2xs text-muted-foreground", children: meta }) : null,
          description ? /* @__PURE__ */ jsx("p", { className: "mt-2 line-clamp-4 text-xs font-normal leading-relaxed text-soft", children: description }) : null
        ] })
      ] }),
      children: /* @__PURE__ */ jsxs(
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
      )
    }
  );
}

export { InlineCitation };
//# sourceMappingURL=chunk-G3C76462.js.map
//# sourceMappingURL=chunk-G3C76462.js.map