"use client";
import { useHoverTip } from './chunk-DYBOXMVG.js';
import { onDarkClass } from './chunk-NKHVPDMY.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var iconButtonSizes = {
  lg: "h-11 w-11 rounded-full [&_svg]:size-4",
  md: "h-9 w-9 rounded-full [&_svg]:size-4",
  sm: "h-7 w-7 rounded-full [&_svg]:size-3.5",
  xs: "h-[11px] w-[11px] rounded-sm hit-area"
};
var IconButton = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ className, icon, label, pressed, size = "md", tone = "default", tooltip = true, onPointerEnter, onPointerMove, onPointerDown, onFocus, ...props }, ref) => {
    const { on, tip } = useHoverTip({ content: label });
    const button = /* @__PURE__ */ jsx(
      "button",
      {
        ref,
        type: props.type ?? "button",
        "aria-label": label,
        "aria-pressed": pressed,
        className: cn(
          "inline-flex shrink-0 items-center justify-center p-0 text-muted-foreground transition-colors duration-(--dur-fast) hover:bg-hover hover:text-foreground focus-ring-inset disabled:pointer-events-none disabled:opacity-40",
          iconButtonSizes[size],
          pressed && "bg-selected text-foreground",
          tone === "onDark" && onDarkClass,
          className
        ),
        ...props,
        onPointerEnter: tooltip ? (event) => {
          onPointerEnter?.(event);
          on.onPointerEnter(event);
        } : onPointerEnter,
        onPointerMove: tooltip ? (event) => {
          onPointerMove?.(event);
          on.onPointerMove(event);
        } : onPointerMove,
        onPointerDown: tooltip ? (event) => {
          onPointerDown?.(event);
          on.onPointerDown();
        } : onPointerDown,
        onFocus: tooltip ? (event) => {
          onFocus?.(event);
          on.onFocus(event);
        } : onFocus,
        children: /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "flex", children: icon })
      }
    );
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      tip,
      button
    ] });
  }
); yunuiPart.displayName = "IconButton"; return yunuiPart; })();


export { IconButton };
//# sourceMappingURL=chunk-2INZSPIV.js.map
//# sourceMappingURL=chunk-2INZSPIV.js.map