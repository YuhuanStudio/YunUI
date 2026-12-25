"use client";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from './chunk-ZZQUTISQ.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function DisclosureCard({
  title,
  summary,
  defaultOpen = false,
  open,
  onOpenChange,
  className,
  children
}) {
  const [internal, setInternal] = useState(defaultOpen);
  const isOpen = open ?? internal;
  const setOpen = (next) => {
    if (open === void 0) setInternal(next);
    onOpenChange?.(next);
  };
  return /* @__PURE__ */ jsxs(
    Collapsible,
    {
      open: isOpen,
      onOpenChange: setOpen,
      "data-yunui": "disclosure-card",
      "data-state": isOpen ? "open" : "closed",
      className: cn("rounded-2xl border border-border bg-card p-3", className),
      children: [
        /* @__PURE__ */ jsx(CollapsibleTrigger, { asChild: true, children: /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            className: "hit-area flex w-full cursor-pointer items-center gap-2 rounded-md text-left focus-ring",
            children: [
              /* @__PURE__ */ jsx("span", { className: "shrink-0 text-ui font-medium text-foreground", children: title }),
              !isOpen && summary != null ? /* @__PURE__ */ jsx("span", { "data-slot": "summary", className: "min-w-0 flex-1 truncate text-ui leading-snug text-muted-foreground", children: summary }) : /* @__PURE__ */ jsx("span", { className: "flex-1" }),
              /* @__PURE__ */ jsx(
                ChevronDown,
                {
                  "aria-hidden": "true",
                  size: 10,
                  strokeWidth: 2.5,
                  className: cn(
                    "shrink-0 text-muted-foreground transition-transform duration-(--dur-base) ease-out motion-reduce:transition-none",
                    !isOpen && "-rotate-90"
                  )
                }
              )
            ]
          }
        ) }),
        /* @__PURE__ */ jsx(CollapsibleContent, { children: /* @__PURE__ */ jsx("div", { className: "pt-3", children }) })
      ]
    }
  );
}

export { DisclosureCard };
//# sourceMappingURL=chunk-TLMW2HVF.js.map
//# sourceMappingURL=chunk-TLMW2HVF.js.map