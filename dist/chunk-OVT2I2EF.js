"use client";
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var ChoiceCard = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(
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
); c.displayName = "ChoiceCard"; return c; })();


export { ChoiceCard };
//# sourceMappingURL=chunk-OVT2I2EF.js.map
//# sourceMappingURL=chunk-OVT2I2EF.js.map