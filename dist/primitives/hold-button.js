"use client";
import { jsxs, jsx } from 'react/jsx-runtime';
import * as React from 'react';
import { cn } from '../lib/cn.js';

const VARIANT = { secondary: "btn-secondary", ghost: "btn-ghost", outline: "btn-outline", destructive: "btn-red" };
const SIZE = { sm: "btn-sm", md: "", lg: "btn-lg" };
const HoldButton = React.forwardRef(
  ({ onHold, duration = 3e3, variant = "secondary", size = "md", className, children, disabled, ...props }, ref) => {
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
    return /* @__PURE__ */ jsxs(
      "button",
      {
        ref,
        type: "button",
        disabled,
        "data-holding": holding || void 0,
        className: cn("btn relative overflow-hidden select-none touch-none", VARIANT[variant], SIZE[size], className),
        onPointerDown: (e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          start();
        },
        onPointerUp: stop,
        onPointerCancel: stop,
        onLostPointerCapture: stop,
        onKeyDown: (e) => {
          if ((e.key === " " || e.key === "Enter") && !e.repeat) {
            e.preventDefault();
            start();
          }
        },
        onKeyUp: (e) => (e.key === " " || e.key === "Enter") && stop(),
        onBlur: stop,
        onContextMenu: (e) => e.preventDefault(),
        ...props,
        children: [
          /* @__PURE__ */ jsx(
            "span",
            {
              "aria-hidden": true,
              className: "pointer-events-none absolute inset-y-0 left-0 bg-current opacity-15 motion-reduce:transition-none",
              style: {
                width: holding ? "100%" : "0%",
                transition: holding ? `width ${duration}ms linear` : "width 150ms ease-out"
              }
            }
          ),
          /* @__PURE__ */ jsx("span", { className: "relative inline-flex items-center gap-2", children })
        ]
      }
    );
  }
);
HoldButton.displayName = "HoldButton";

export { HoldButton };
//# sourceMappingURL=hold-button.js.map
//# sourceMappingURL=hold-button.js.map