"use client";
import { HoverTip } from './chunk-4MEIWRE4.js';
import { cn } from './chunk-C6SLNSSK.js';
import * as React from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var ToolbarItem = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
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
          "disabled:pointer-events-none disabled:opacity-50 focus-ring-inset",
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
    return showLabel || children ? button : /* @__PURE__ */ jsx(HoverTip, { content: label, side: tooltipSide, children: button });
  }
); yunuiPart.displayName = "ToolbarItem"; return yunuiPart; })();


export { ToolbarItem };
//# sourceMappingURL=chunk-UFQLL5IJ.js.map
//# sourceMappingURL=chunk-UFQLL5IJ.js.map