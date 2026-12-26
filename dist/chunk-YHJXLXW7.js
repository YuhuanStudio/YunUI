"use client";
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var ChoiceCard = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ selected = false, media, title, description, className, type, ...props }, ref) => /* @__PURE__ */ jsxs(
    "button",
    {
      ref,
      type: type ?? "button",
      "aria-pressed": selected,
      className: cn(
        "card card-interactive group block h-full w-full overflow-hidden p-0 text-left",
        "focus-ring",
        selected && "border-[color:var(--brand-ink,var(--text-primary))]",
        className
      ),
      ...props,
      children: [
        media != null && /* @__PURE__ */ jsx("span", { className: "block overflow-hidden bg-muted [&>img]:block [&>img]:w-full", children: media }),
        /* @__PURE__ */ jsxs("span", { className: "block px-3 py-2", children: [
          /* @__PURE__ */ jsx("span", { className: "line-clamp-2 text-sm font-medium text-foreground", children: title }),
          description != null && /* @__PURE__ */ jsx("span", { className: "mt-0.5 line-clamp-2 text-xs text-muted-foreground", children: description })
        ] })
      ]
    }
  )
); yunuiPart.displayName = "ChoiceCard"; return yunuiPart; })();


export { ChoiceCard };
//# sourceMappingURL=chunk-YHJXLXW7.js.map
//# sourceMappingURL=chunk-YHJXLXW7.js.map