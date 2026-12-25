"use client";
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from './chunk-Z6BLWSE2.js';
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';

var iconButtonSizes = {
  md: "p-2",
  sm: "h-8 w-8 p-0 inline-flex items-center justify-center",
  xs: "h-[11px] w-[11px] p-0 inline-flex items-center justify-center hit-area"
};
var IconButton = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(
  ({ className, icon, label, pressed, size = "md", tooltip = true, ...props }, ref) => {
    const button = /* @__PURE__ */ jsx(
      "button",
      {
        ref,
        type: props.type ?? "button",
        "aria-label": label,
        "aria-pressed": pressed,
        className: cn(
          iconButtonSizes[size],
          "rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          pressed && "bg-muted text-foreground",
          className
        ),
        ...props,
        children: /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: icon })
      }
    );
    if (!tooltip) return button;
    return /* @__PURE__ */ jsx(TooltipProvider, { delayDuration: 300, children: /* @__PURE__ */ jsxs(Tooltip, { children: [
      /* @__PURE__ */ jsx(TooltipTrigger, { asChild: true, children: button }),
      /* @__PURE__ */ jsx(TooltipContent, { children: label })
    ] }) });
  }
); c.displayName = "IconButton"; return c; })();


export { IconButton };
//# sourceMappingURL=chunk-EW2R36U6.js.map
//# sourceMappingURL=chunk-EW2R36U6.js.map