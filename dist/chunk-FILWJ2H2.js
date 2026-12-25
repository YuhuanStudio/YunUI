"use client";
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from './chunk-Z6BLWSE2.js';
import { cn } from './chunk-HB7CGNBN.js';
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
          "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full text-sm font-medium whitespace-nowrap outline-none transition-colors duration-(--dur-fast) ease-(--ease-standard)",
          "focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
          showLabel || children ? "px-3.5" : "w-9",
          emphasis ? "bg-foreground text-background hover:bg-foreground/90" : pressed ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
          "[&_svg]:size-[18px] [&_svg]:shrink-0",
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
//# sourceMappingURL=chunk-FILWJ2H2.js.map
//# sourceMappingURL=chunk-FILWJ2H2.js.map