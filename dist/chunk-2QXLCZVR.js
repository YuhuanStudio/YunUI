"use client";
import { mirrorKey } from './chunk-7NZQUPSB.js';
import { cn } from './chunk-C6SLNSSK.js';
import * as React from 'react';
import { useDirection } from '@radix-ui/react-direction';
import { jsx } from 'react/jsx-runtime';

var SNAP = 8;
var STEP = 16;
function SplitHandle({ axis = "x", value, min, max, grow = 1, rest, collapsible = false, onLive, onCommit, onReset, label, disabled, controls, className, style }) {
  const direction = useDirection();
  const sign = grow * (axis === "x" && direction === "rtl" ? -1 : 1);
  const drag = React.useRef(null);
  const open = React.useRef(value || rest || min);
  if (value > 0) open.current = value;
  const clamp = (size) => Math.round(Math.min(max, Math.max(min, size)));
  const show = (node, size) => {
    node.setAttribute("aria-valuenow", String(size));
    node.toggleAttribute("data-end", size === max || size === min);
  };
  const finish = (node, keep) => {
    const now = drag.current;
    if (!now) return;
    drag.current = null;
    now.stop();
    node.removeAttribute("data-held");
    node.removeAttribute("data-end");
    if (!keep) {
      node.setAttribute("aria-valuenow", String(now.from));
      onLive(now.from);
    } else if (now.to !== now.from) onCommit(now.to);
  };
  React.useEffect(() => () => drag.current?.stop(), []);
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "separator",
      "aria-orientation": axis === "x" ? "vertical" : "horizontal",
      "aria-label": label,
      "aria-valuenow": value,
      "aria-valuemin": collapsible ? 0 : min,
      "aria-valuemax": max,
      "aria-controls": controls,
      "aria-disabled": disabled || void 0,
      tabIndex: disabled ? -1 : 0,
      "data-axis": axis,
      "data-shut": value === 0 ? "" : void 0,
      "data-yunui": "split-handle",
      title: value === 0 ? label : void 0,
      style,
      className: cn("yunui-split-handle", className),
      onPointerMove: (event) => {
        const node = event.currentTarget;
        const box = node.getBoundingClientRect();
        const at = axis === "x" ? event.clientY - box.top : event.clientX - box.left;
        const length = axis === "x" ? box.height : box.width;
        node.style.setProperty("--split-at", `${Math.round(Math.min(length - 24, Math.max(24, at)))}px`);
        const now = drag.current;
        if (!now) return;
        const raw = now.from + ((axis === "x" ? event.clientX : event.clientY) - now.start) * sign;
        const next = collapsible && raw < min / 2 ? 0 : rest !== void 0 && Math.abs(raw - rest) <= SNAP ? clamp(rest) : clamp(raw);
        if (next === now.to) return;
        now.to = next;
        show(node, next);
        onLive(next);
      },
      onPointerLeave: (event) => {
        if (!drag.current) event.currentTarget.style.removeProperty("--split-at");
      },
      onPointerDown: (event) => {
        if (event.button !== 0 || disabled) return;
        event.preventDefault();
        const node = event.currentTarget;
        node.setPointerCapture?.(event.pointerId);
        const escape = (e) => {
          if (e.key !== "Escape") return;
          e.preventDefault();
          e.stopPropagation();
          finish(node, false);
        };
        window.addEventListener("keydown", escape, true);
        drag.current = { start: axis === "x" ? event.clientX : event.clientY, from: value, to: value, stop: () => window.removeEventListener("keydown", escape, true) };
        node.setAttribute("data-held", "");
      },
      onPointerUp: (event) => {
        const now = drag.current;
        const still = now && Math.abs((axis === "x" ? event.clientX : event.clientY) - now.start) < 4;
        finish(event.currentTarget, true);
        if (still && value === 0) onCommit(clamp(open.current));
      },
      onPointerCancel: (event) => finish(event.currentTarget, false),
      onDoubleClick: () => {
        if (disabled) return;
        if (onReset) onReset();
        else if (rest !== void 0) onCommit(clamp(rest));
      },
      onKeyDown: (event) => {
        if (disabled) return;
        const key = axis === "x" ? mirrorKey(event.key, direction) : event.key;
        const [less, more] = axis === "x" ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
        const step = (event.shiftKey ? STEP * 4 : STEP) * grow;
        let next = null;
        if (key === less) next = clamp(value - step);
        else if (key === more) next = clamp(value + step);
        else if (key === "Home") next = min;
        else if (key === "End") next = max;
        else if (key === "Enter" && collapsible) next = value === 0 ? clamp(open.current) : 0;
        if (next === null) return;
        event.preventDefault();
        onCommit(next);
      },
      children: /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "yunui-split-line" })
    }
  );
}

export { SplitHandle };
//# sourceMappingURL=chunk-2QXLCZVR.js.map
//# sourceMappingURL=chunk-2QXLCZVR.js.map