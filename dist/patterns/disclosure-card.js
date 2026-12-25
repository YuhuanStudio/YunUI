"use client";
import { jsxs, jsx } from 'react/jsx-runtime';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../lib/cn.js';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '../primitives/collapsible.js';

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
      className: cn("rounded-[20px] border border-(--border-hairline) bg-(--bg-card) p-3", className),
      children: [
        /* @__PURE__ */ jsx(CollapsibleTrigger, { asChild: true, children: /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            className: "flex w-full cursor-pointer items-center gap-2 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
            children: [
              /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs font-medium text-(--text-primary)", children: title }),
              !isOpen && summary != null ? /* @__PURE__ */ jsx("span", { "data-slot": "summary", className: "min-w-0 flex-1 truncate text-[0.8125rem] leading-snug text-(--text-tertiary)", children: summary }) : /* @__PURE__ */ jsx("span", { className: "flex-1" }),
              /* @__PURE__ */ jsx(
                ChevronDown,
                {
                  "aria-hidden": "true",
                  size: 10,
                  strokeWidth: 2.5,
                  className: cn(
                    "shrink-0 text-(--text-muted) transition-transform duration-(--dur-base) ease-out motion-reduce:transition-none",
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
//# sourceMappingURL=disclosure-card.js.map
//# sourceMappingURL=disclosure-card.js.map