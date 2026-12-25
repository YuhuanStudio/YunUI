"use client";
import { jsxs, jsx } from 'react/jsx-runtime';
import * as React from 'react';
import { cn } from '../lib/cn.js';

const ChoiceCard = React.forwardRef(
  ({ selected = false, media, title, description, className, type, ...props }, ref) => /* @__PURE__ */ jsxs(
    "button",
    {
      ref,
      type: type ?? "button",
      "aria-pressed": selected,
      className: cn(
        "card card-interactive group block h-full w-full overflow-hidden p-0 text-left outline-none",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        selected && "border-foreground",
        className
      ),
      ...props,
      children: [
        media != null && /* @__PURE__ */ jsx("span", { className: "block overflow-hidden bg-muted/50 [&>img]:block [&>img]:w-full", children: media }),
        /* @__PURE__ */ jsxs("span", { className: "block px-3 py-2", children: [
          /* @__PURE__ */ jsx("span", { className: "line-clamp-2 text-sm font-medium text-foreground", children: title }),
          description != null && /* @__PURE__ */ jsx("span", { className: "mt-0.5 line-clamp-2 text-xs text-muted-foreground", children: description })
        ] })
      ]
    }
  )
);
ChoiceCard.displayName = "ChoiceCard";

export { ChoiceCard };
//# sourceMappingURL=choice-card.js.map
//# sourceMappingURL=choice-card.js.map