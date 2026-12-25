"use client";
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from './chunk-YROZIGSL.js';
import { onDarkClass } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';

var iconButtonSizes = {
  md: "h-9 w-9 rounded-full [&_svg]:size-4",
  sm: "h-7 w-7 rounded-full [&_svg]:size-3.5",
  xs: "h-[11px] w-[11px] rounded-sm hit-area"
};
var IconButton = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(
  ({ className, icon, label, pressed, size = "md", tone = "default", tooltip = true, ...props }, ref) => {
    const button = /* @__PURE__ */ jsx(
      "button",
      {
        ref,
        type: props.type ?? "button",
        "aria-label": label,
        "aria-pressed": pressed,
        className: cn(
          "inline-flex shrink-0 items-center justify-center p-0 text-muted-foreground transition-colors duration-(--dur-fast) hover:bg-hover hover:text-foreground focus-ring disabled:pointer-events-none disabled:opacity-40",
          iconButtonSizes[size],
          pressed && "bg-selected text-foreground",
          tone === "onDark" && onDarkClass,
          className
        ),
        ...props,
        children: /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "flex", children: icon })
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
//# sourceMappingURL=chunk-EBXYTSXB.js.map
//# sourceMappingURL=chunk-EBXYTSXB.js.map