"use client";
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var VARIANT = { secondary: "btn-secondary", ghost: "btn-ghost", outline: "btn-outline", destructive: "btn-red" };
var SIZE = { sm: "btn-sm", md: "", lg: "btn-lg" };
var HoldButton = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ onHold, duration = 3e3, variant = "secondary", size = "md", className, children, disabled, onPointerDown, onPointerUp, onPointerCancel, onLostPointerCapture, onKeyDown, onKeyUp, onBlur, onContextMenu, ...props }, ref) => {
    const [holding, setHolding] = React.useState(false);
    const timer = React.useRef(null);
    const fire = React.useRef(onHold);
    fire.current = onHold;
    const stop = React.useCallback(() => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      setHolding(false);
    }, []);
    const start = React.useCallback(() => {
      if (disabled || timer.current) return;
      setHolding(true);
      timer.current = setTimeout(() => {
        timer.current = null;
        setHolding(false);
        fire.current();
      }, duration);
    }, [disabled, duration]);
    React.useEffect(() => stop, [stop]);
    const fill = React.useRef(null);
    React.useLayoutEffect(() => {
      fill.current?.style.setProperty("transition", holding ? `width ${duration}ms linear` : "width 150ms ease-out", "important");
    }, [holding, duration]);
    React.useEffect(() => {
      if (disabled) stop();
    }, [disabled, stop]);
    return /* @__PURE__ */ jsxs(
      "button",
      {
        ref,
        type: "button",
        disabled,
        "data-holding": holding || void 0,
        className: cn("btn relative overflow-hidden select-none touch-none", VARIANT[variant], SIZE[size], className),
        onPointerDown: (e) => {
          onPointerDown?.(e);
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          start();
        },
        onPointerUp: (e) => (onPointerUp?.(e), stop()),
        onPointerCancel: (e) => (onPointerCancel?.(e), stop()),
        onLostPointerCapture: (e) => (onLostPointerCapture?.(e), stop()),
        onKeyDown: (e) => {
          onKeyDown?.(e);
          if ((e.key === " " || e.key === "Enter") && !e.repeat) {
            e.preventDefault();
            start();
          }
        },
        onKeyUp: (e) => {
          onKeyUp?.(e);
          if (e.key === " " || e.key === "Enter") stop();
        },
        onBlur: (e) => (onBlur?.(e), stop()),
        onContextMenu: (e) => (onContextMenu?.(e), e.preventDefault()),
        ...props,
        children: [
          /* @__PURE__ */ jsx(
            "span",
            {
              ref: fill,
              "aria-hidden": true,
              className: "pointer-events-none absolute inset-y-0 left-0 bg-current opacity-15",
              style: { width: holding ? "100%" : "0%" }
            }
          ),
          /* @__PURE__ */ jsx("span", { className: "relative inline-flex items-center gap-2", children })
        ]
      }
    );
  }
); yunuiPart.displayName = "HoldButton"; return yunuiPart; })();


export { HoldButton };
//# sourceMappingURL=chunk-NNVSL7HJ.js.map
//# sourceMappingURL=chunk-NNVSL7HJ.js.map