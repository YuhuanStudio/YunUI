"use client";
import { CollapsibleContent, Collapsible, CollapsibleTrigger } from './chunk-YZNUQ2XA.js';
import { Chevron } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { forwardRef, useId, useState } from 'react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var SectionCard = /* @__PURE__ */ forwardRef(function SectionCard2({ icon, title, description, action, footer, padding = "default", collapsible = false, defaultOpen = true, open, onOpenChange, as = "section", headingLevel = 2, className, children, ...props }, ref) {
  const titleId = useId();
  const [own, setOwn] = useState(defaultOpen);
  const shown = open ?? own;
  const change = (next) => {
    setOwn(next);
    onOpenChange?.(next);
  };
  const Tag = as;
  const Heading = `h${headingLevel}`;
  const flush = padding === "none";
  const has = (node) => node !== void 0 && node !== null && node !== false;
  const words = /* @__PURE__ */ jsx(Heading, { id: titleId, className: "yunui-card-title m-0 min-w-0 text-sm font-semibold leading-5 [overflow-wrap:anywhere]", children: collapsible ? /* @__PURE__ */ jsx(CollapsibleTrigger, { asChild: true, children: /* @__PURE__ */ jsx("button", { type: "button", className: "cursor-pointer text-start font-semibold focus-ring-cover after:rounded-2xl!", children: title }) }) : title });
  const head = /* @__PURE__ */ jsxs("div", { "data-slot": "head", className: cn("relative flex items-start gap-2 p-4", collapsible && "rounded-[inherit]"), children: [
    /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-4 gap-y-3", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex min-w-40 flex-1 items-start gap-2.5", children: [
        has(icon) && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "flex h-5 shrink-0 items-center text-muted-foreground [&>svg]:size-4", children: icon }),
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
          words,
          has(description) && /* @__PURE__ */ jsx("p", { className: "m-0 mt-0.5 text-xs text-muted-foreground [overflow-wrap:anywhere]", children: description })
        ] })
      ] }),
      has(action) && /* @__PURE__ */ jsx("div", { "data-slot": "action", className: "relative z-10 -my-1 flex min-h-7 max-w-full flex-wrap items-center gap-2", children: action })
    ] }),
    collapsible && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "flex h-5 shrink-0 items-center", children: /* @__PURE__ */ jsx(Chevron, { open: shown }) })
  ] });
  const rest = has(children) || has(footer) ? /* @__PURE__ */ jsxs(Fragment, { children: [
    has(children) && /* @__PURE__ */ jsx("div", { "data-slot": "body", className: cn("min-w-0", !flush && "-mt-1 px-4 pb-4"), children }),
    has(footer) && /* @__PURE__ */ jsx("div", { "data-slot": "footer", className: cn("flex flex-wrap items-center gap-2 px-4 pb-4", (flush || !has(children)) && "pt-1"), children: footer })
  ] }) : null;
  const card = /* @__PURE__ */ jsxs(
    Tag,
    {
      ref,
      "data-yunui": "section-card",
      "aria-labelledby": as === "div" ? void 0 : titleId,
      className: cn("card min-w-0", flush && "overflow-clip", className),
      ...props,
      children: [
        head,
        collapsible ? /* @__PURE__ */ jsx(CollapsibleContent, { className: "motion-reduce:animate-none", children: rest }) : rest
      ]
    }
  );
  if (!collapsible) return card;
  return /* @__PURE__ */ jsx(Collapsible, { asChild: true, open: shown, onOpenChange: change, children: card });
});

export { SectionCard };
//# sourceMappingURL=chunk-IWOVPM5L.js.map
//# sourceMappingURL=chunk-IWOVPM5L.js.map