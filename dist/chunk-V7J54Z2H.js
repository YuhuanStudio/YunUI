"use client";
import { trackClass } from './chunk-WWETWH7W.js';
import { useKeptRef } from './chunk-CHNFP23O.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useDirection } from '@radix-ui/react-direction';
import * as React from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var BACK_KEYS = {
  "from-left": ["Home", "PageDown", "ArrowDown", "ArrowLeft"],
  "from-right": ["Home", "PageDown", "ArrowDown", "ArrowRight"],
  "from-bottom": ["Home", "PageDown", "ArrowDown", "ArrowLeft"],
  "from-top": ["Home", "PageDown", "ArrowUp", "ArrowLeft"]
};
var ARROWS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
var PAGES = ["PageUp", "PageDown"];
function decimals(value) {
  if (!Number.isFinite(value)) return 0;
  const text = value.toString();
  const [coefficient, exponent] = text.split("e");
  const after = coefficient.split(".")[1]?.length ?? 0;
  return exponent ? Math.max(0, after - Number(exponent)) : after;
}
var round = (value, places) => Math.round(value * 10 ** places) / 10 ** places;
var clamp = (value, low, high) => Math.min(high, Math.max(low, value));
var Slider = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(function Slider2({
  className,
  "aria-label": ariaLabel,
  label = ariaLabel,
  size = "default",
  name,
  form,
  min = 0,
  max = 100,
  step = 1,
  orientation = "horizontal",
  disabled = false,
  minStepsBetweenThumbs = 0,
  defaultValue = [min],
  value,
  onValueChange,
  onValueCommit,
  inverted = false,
  dir: dirProp,
  asChild: _asChild,
  children: _children,
  style,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onKeyDown,
  ...props
}, forwarded) {
  const sm = size === "sm";
  const direction = useDirection(dirProp);
  const horizontal = orientation === "horizontal";
  const forward = horizontal ? direction === "ltr" !== inverted : !inverted;
  const start = horizontal ? forward ? "left" : "right" : forward ? "bottom" : "top";
  const end = horizontal ? forward ? "right" : "left" : forward ? "top" : "bottom";
  const [own, setOwn] = React.useState(defaultValue);
  const values = value ?? own;
  const latest = React.useRef(values);
  latest.current = values;
  const initial = React.useRef(values);
  const before = React.useRef(values);
  const active = React.useRef(0);
  const keyboard = React.useRef(false);
  const rect = React.useRef(void 0);
  const root = React.useRef(null);
  const thumbs = () => Array.from(root.current?.querySelectorAll('[role="slider"]') ?? []);
  const set = (next) => {
    if (value === void 0) {
      latest.current = next;
      setOwn(next);
    }
    thumbs()[active.current]?.focus({ preventScroll: true, focusVisible: keyboard.current });
    keyboard.current = false;
    onValueChange?.(next);
  };
  const update = (target, at, commit = false) => {
    const places = decimals(step);
    const snapped = clamp(round(Math.round((target - min) / step) * step + min, places), min, max);
    const previous = latest.current;
    const next = [...previous];
    next[at] = snapped;
    next.sort((a, b) => a - b);
    const gap = minStepsBetweenThumbs * step;
    if (gap > 0 && next.some((n, i) => i > 0 && n - next[i - 1] < gap)) return;
    active.current = next.indexOf(snapped);
    if (String(next) === String(previous)) return;
    if (commit) onValueCommit?.(next);
    set(next);
  };
  const [inForm, setInForm] = React.useState(false);
  const reset = React.useRef(() => {
  });
  reset.current = () => {
    if (String(initial.current) !== String(latest.current)) set(initial.current);
  };
  React.useEffect(() => {
    const node = root.current;
    const owner = form ? node?.ownerDocument.getElementById(form) : node?.closest("form");
    if (!(owner instanceof HTMLFormElement)) return;
    setInForm(true);
    const listener = () => reset.current();
    owner.addEventListener("reset", listener);
    return () => owner.removeEventListener("reset", listener);
  }, [form]);
  const fromPointer = (event) => {
    const box = rect.current ??= root.current.getBoundingClientRect();
    const length = horizontal ? box.width : box.height;
    const along = horizontal ? event.clientX - box.left : event.clientY - box.top;
    const fromMin = horizontal ? forward : !forward;
    const share = length ? along / length : 0;
    return fromMin ? min + share * (max - min) : max - share * (max - min);
  };
  const percent = (n) => clamp(100 / (max - min) * (n - min), 0, 100);
  const percents = values.map(percent);
  const low = values.length > 1 ? Math.min(...percents) : 0;
  const high = 100 - Math.max(...percents);
  const off = disabled ? "" : void 0;
  return /* @__PURE__ */ jsxs(
    "span",
    {
      "aria-disabled": disabled,
      "data-disabled": off,
      dir: horizontal ? direction : void 0,
      "data-orientation": orientation,
      "data-size": size,
      className: cn("relative flex w-full touch-none select-none items-center data-[disabled]:opacity-50", sm ? "px-1.5 py-1" : "px-2.5", className),
      ...props,
      style: { ...style, ["--radix-slider-thumb-transform"]: horizontal ? "translateX(-50%)" : "translateY(50%)" },
      ref: useKeptRef(root, forwarded),
      onKeyDown: (event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        const { key } = event;
        if (key !== "Home" && key !== "End" && !PAGES.includes(key) && !ARROWS.includes(key)) return;
        event.preventDefault();
        if (disabled) return;
        keyboard.current = true;
        if (key === "Home") return update(min, 0, true);
        if (key === "End") return update(max, latest.current.length - 1, true);
        const way = BACK_KEYS[`from-${start}`].includes(key) ? -1 : 1;
        const jump = PAGES.includes(key) || event.shiftKey && ARROWS.includes(key) ? 10 : 1;
        const places = decimals(step);
        const current = latest.current[active.current];
        const steps = (current - min) / step;
        const nearest = Math.round(steps);
        const aligned = round(nearest * step + min, places) === round(current, places);
        const next = aligned ? nearest + jump * way : way > 0 ? Math.ceil(steps) : Math.floor(steps);
        update(round(next * step + min, places), active.current, true);
      },
      onPointerDown: (event) => {
        onPointerDown?.(event);
        if (event.defaultPrevented) return;
        if (!disabled) {
          before.current = latest.current;
          keyboard.current = false;
        }
        const target = event.target;
        target.setPointerCapture(event.pointerId);
        event.preventDefault();
        if (target.getAttribute("role") === "slider") return target.focus({ preventScroll: true, focusVisible: false });
        if (disabled) return;
        const point = fromPointer(event);
        const distances = latest.current.map((n) => Math.abs(n - point));
        update(point, distances.indexOf(Math.min(...distances)));
      },
      onPointerMove: (event) => {
        onPointerMove?.(event);
        if (event.defaultPrevented || disabled) return;
        if (event.target.hasPointerCapture(event.pointerId)) update(fromPointer(event), active.current);
      },
      onPointerUp: (event) => {
        onPointerUp?.(event);
        const target = event.target;
        if (event.defaultPrevented || !target.hasPointerCapture(event.pointerId)) return;
        target.releasePointerCapture(event.pointerId);
        rect.current = void 0;
        if (!disabled && String(latest.current) !== String(before.current)) onValueCommit?.(latest.current);
      },
      children: [
        /* @__PURE__ */ jsx("span", { "data-disabled": off, "data-orientation": orientation, className: cn("relative w-full grow overflow-hidden rounded-full", trackClass, sm ? "h-1" : "h-1.5"), children: /* @__PURE__ */ jsx("span", { "data-orientation": orientation, "data-disabled": off, className: "absolute h-full bg-[var(--fill-ink,var(--text-primary))]", style: { [start]: `${low}%`, [end]: `${high}%` } }) }),
        values.map((n, index) => /* @__PURE__ */ jsxs(React.Fragment, { children: [
          /* @__PURE__ */ jsx("span", { style: { position: "absolute", [start]: `${percents[index]}%`, transform: horizontal ? `translateX(${forward ? "-" : ""}${percents[index]}%)` : `translateY(${forward ? "" : "-"}${percents[index]}%)` }, children: /* @__PURE__ */ jsx(
            "span",
            {
              role: "slider",
              "aria-label": values.length > 1 && label ? `${label} (${index + 1}/${values.length})` : label,
              "aria-valuemin": min,
              "aria-valuenow": n,
              "aria-valuemax": max,
              "aria-orientation": orientation,
              "data-orientation": orientation,
              "data-disabled": off,
              tabIndex: disabled ? void 0 : 0,
              className: cn(
                "relative block rounded-full bg-background shadow transition-colors data-[disabled]:pointer-events-none focus-ring",
                sm ? "size-3 border-[1.5px] border-[color:var(--fill-ink,var(--text-primary))] before:absolute before:-inset-2 before:content-['']" : "h-5 w-5 border-2 border-[color:var(--fill-ink,var(--text-primary))] before:absolute before:-inset-1 before:content-['']"
              ),
              onFocus: () => {
                active.current = index;
              }
            }
          ) }),
          (inForm || name !== void 0 || form !== void 0) && /* @__PURE__ */ jsx(FormValue, { name: name ? name + (values.length > 1 ? "[]" : "") : void 0, form, value: n })
        ] }, index))
      ]
    }
  );
}); yunuiPart.displayName = "Slider"; return yunuiPart; })();

function FormValue({ value, ...props }) {
  const input = React.useRef(null);
  const was = React.useRef(value);
  React.useEffect(() => {
    const node = input.current;
    if (!node || was.current === value) return;
    was.current = value;
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(node, value);
    node.dispatchEvent(new Event("input", { bubbles: true }));
  }, [value]);
  return /* @__PURE__ */ jsx("input", { ref: input, style: { display: "none" }, ...props, defaultValue: value });
}

export { Slider };
//# sourceMappingURL=chunk-V7J54Z2H.js.map
//# sourceMappingURL=chunk-V7J54Z2H.js.map