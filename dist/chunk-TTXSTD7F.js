"use client";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from './chunk-MQ3AA674.js';
import { Chevron, disclosureClass } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState } from 'react';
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
      className: cn("rounded-2xl border border-border bg-card p-1.5", className),
      children: [
        /* @__PURE__ */ jsx(CollapsibleTrigger, { asChild: true, children: /* @__PURE__ */ jsxs("button", { type: "button", className: cn(disclosureClass, "cursor-pointer"), children: [
          /* @__PURE__ */ jsx("span", { title: typeof title === "string" ? title : void 0, className: "max-w-[70%] shrink-0 truncate font-medium text-foreground", children: title }),
          !isOpen && summary != null ? /* @__PURE__ */ jsx("span", { "data-slot": "summary", className: "min-w-0 flex-1 truncate leading-snug text-muted-foreground", children: summary }) : /* @__PURE__ */ jsx("span", { className: "flex-1" }),
          /* @__PURE__ */ jsx(Chevron, { open: isOpen })
        ] }) }),
        /* @__PURE__ */ jsx(CollapsibleContent, { className: "motion-reduce:animate-none", children: /* @__PURE__ */ jsx("div", { className: "px-2 pb-1.5 pt-2", children }) })
      ]
    }
  );
}

export { DisclosureCard };
//# sourceMappingURL=chunk-TTXSTD7F.js.map
//# sourceMappingURL=chunk-TTXSTD7F.js.map