"use client";
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from './chunk-YROZIGSL.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var ToolbarItem = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(
  ({ icon, label, showLabel = false, pressed, emphasis = false, tooltipSide = "top", className, type, children, ...props }, ref) => {
    const button = /* @__PURE__ */ jsxs(
      "button",
      {
        ref,
        type: type ?? "button",
        "aria-label": showLabel ? void 0 : label,
        "aria-pressed": pressed,
        className: cn(
          "inline-flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-full text-xs font-medium whitespace-nowrap pointer-coarse:h-9 transition-colors duration-(--dur-fast) ease-(--ease-standard)",
          "disabled:pointer-events-none disabled:opacity-50 focus-ring",
          showLabel || children ? "px-2.5" : "w-7 pointer-coarse:w-9",
          emphasis ? "bg-primary text-primary-foreground hover:bg-primary/90" : pressed ? "bg-selected text-foreground" : "text-muted-foreground hover:bg-hover hover:text-foreground",
          "[&_svg]:size-3.5 [&_svg]:shrink-0",
          className
        ),
        ...props,
        children: [
          icon,
          showLabel && /* @__PURE__ */ jsx("span", { children: label }),
          children
        ]
      }
    );
    if (showLabel || children) return button;
    return /* @__PURE__ */ jsx(TooltipProvider, { delayDuration: 300, children: /* @__PURE__ */ jsxs(Tooltip, { children: [
      /* @__PURE__ */ jsx(TooltipTrigger, { asChild: true, children: button }),
      /* @__PURE__ */ jsx(TooltipContent, { side: tooltipSide, children: label })
    ] }) });
  }
); c.displayName = "ToolbarItem"; return c; })();


export { ToolbarItem };
//# sourceMappingURL=chunk-NUIMTTD2.js.map
//# sourceMappingURL=chunk-NUIMTTD2.js.map