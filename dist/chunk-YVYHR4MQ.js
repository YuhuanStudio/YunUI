"use client";
import { ToolbarPriority } from './chunk-HWAUZM5V.js';
import { HoverTip } from './chunk-SG4VBEJY.js';
import { useKeptRef } from './chunk-CHNFP23O.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import * as React from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var ToolbarItem = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ icon, label, showLabel = false, pressed, emphasis = false, tooltipSide = "top", truncate = false, priority: asked, className, type, children, ...props }, ref) => {
    const inherited = React.useContext(ToolbarPriority);
    const priority = asked ?? inherited;
    const fits = truncate || priority !== void 0;
    const own = React.useRef(null);
    const setRef = useKeptRef(own, ref);
    useIsomorphicLayoutEffect(() => {
      if (fits && own.current) own.current.yunuiToolbarItem = { label, icon, pressed, disabled: props.disabled };
    });
    const words = showLabel || !!children;
    const button = /* @__PURE__ */ jsxs(
      "button",
      {
        ref: fits ? setRef : ref,
        "data-toolbar-fit": fits ? label : void 0,
        "data-toolbar-priority": priority,
        "data-toolbar-truncate": truncate && words ? "" : void 0,
        "data-toolbar-icon": fits && icon && showLabel ? "" : void 0,
        title: truncate && words ? label : void 0,
        type: type ?? "button",
        "aria-label": showLabel ? void 0 : label,
        "aria-pressed": pressed,
        className: cn(
          "inline-flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-full text-xs font-medium whitespace-nowrap pointer-coarse:h-9 transition-colors duration-(--dur-fast) ease-(--ease-standard)",
          "disabled:pointer-events-none disabled:opacity-50 focus-ring-inset",
          showLabel || children ? "px-2.5" : "w-7 pointer-coarse:w-9",
          fits && "data-[fit=more]:hidden",
          truncate && words && "min-w-0 shrink",
          priority !== void 0 && showLabel && icon && "data-[fit=icon]:w-7 data-[fit=icon]:gap-0 data-[fit=icon]:px-0 pointer-coarse:data-[fit=icon]:w-9 [&[data-fit=icon]>[data-toolbar-label]]:sr-only",
          emphasis ? "bg-primary text-primary-foreground hover:bg-primary/90" : pressed ? "bg-selected text-foreground" : "text-muted-foreground hover:bg-hover hover:text-foreground",
          "[&_svg]:size-3.5 [&_svg]:shrink-0",
          className
        ),
        ...props,
        children: [
          icon,
          showLabel && /* @__PURE__ */ jsx("span", { "data-toolbar-label": fits ? "" : void 0, className: truncate ? "min-w-0 truncate" : void 0, children: label }),
          truncate && typeof children === "string" ? /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", children }) : children
        ]
      }
    );
    return showLabel || children ? button : /* @__PURE__ */ jsx(HoverTip, { content: label, side: tooltipSide, children: button });
  }
); yunuiPart.displayName = "ToolbarItem"; return yunuiPart; })();


export { ToolbarItem };
//# sourceMappingURL=chunk-YVYHR4MQ.js.map
//# sourceMappingURL=chunk-YVYHR4MQ.js.map