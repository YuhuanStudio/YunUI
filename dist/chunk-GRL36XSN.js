"use client";
import { useFieldControl } from './chunk-L7S3OPDA.js';
import { IconAction, fieldBoxClass, FieldError } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { MoveHorizontal, Minus, Plus } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

var PER_STEP = 3;
var decimals = (n) => (String(n).split(".")[1] ?? "").length;
var NumberField = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  (all, ref) => {
    const { className, value: valueProp, defaultValue, onChange: onChangeProp, allowEmpty, min, max, step = 1, error, unit, size = "md", scrub: scrubProp, scrubLabel, steppers: steppersProp, disabled, readOnly, labels, id, "aria-describedby": describedBy, "aria-label": ariaLabel, onKeyDown, onBlur, ...props } = all;
    const [own, setOwn] = React.useState(defaultValue);
    const uncontrolled = valueProp === void 0 && (defaultValue !== void 0 ? !(allowEmpty && "value" in all) : !!allowEmpty && !("value" in all));
    const value = uncontrolled ? own : valueProp;
    const onChange = (next) => {
      if (uncontrolled) setOwn(next);
      onChangeProp?.(next);
    };
    const { field, id: fieldId, describedBy: described } = useFieldControl({ id, "aria-describedby": describedBy });
    const shownError = field?.messaged ? void 0 : error;
    const invalid = !!error || !!field?.invalid;
    const errorId = shownError ? `${fieldId}-error` : void 0;
    const unitId = unit ? `${fieldId}-unit` : void 0;
    const describedByIds = [described, unitId, errorId].filter(Boolean).join(" ") || void 0;
    const clamp = (n) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
    const filled = typeof value === "number" && !Number.isNaN(value);
    const empty = !!allowEmpty && !filled;
    const base = filled ? value : empty ? clamp(0) : 0;
    const start = () => clamp(min ?? 0);
    const stepped = (from, steps) => clamp(Number((from + steps * step).toFixed(Math.max(decimals(step), decimals(from)))));
    const bump = (steps) => onChange(empty ? start() : stepped(base, steps));
    const scrub = scrubProp || scrubLabel != null;
    const steppers = steppersProp ?? !scrub;
    const sm = size === "sm";
    const atMin = !empty && min != null && base <= min;
    const atMax = !empty && max != null && base >= max;
    const off = disabled || readOnly;
    const [draft, setDraft] = React.useState();
    const drag = React.useRef(null);
    React.useEffect(() => () => drag.current?.(), []);
    const startScrub = (event) => {
      if (off || event.button !== 0) return;
      event.preventDefault();
      drag.current?.();
      setDraft(void 0);
      const handle2 = event.currentTarget;
      const from = empty ? start() : base;
      const sign = getComputedStyle(handle2).direction === "rtl" ? -1 : 1;
      let x = event.clientX;
      let steps = 0;
      let last = from;
      let rest = 0;
      const move = (e) => {
        rest += (e.clientX - x) * sign;
        x = e.clientX;
        const whole = Math.trunc(rest / PER_STEP);
        if (!whole) return;
        rest -= whole * PER_STEP;
        steps += whole * (e.shiftKey ? 10 : 1);
        const next = stepped(from, steps);
        if (max != null && next >= max || min != null && next <= min) steps = Math.round((next - from) / step);
        if (next !== last) onChange(last = next);
      };
      const cursor = document.documentElement.style.cursor;
      const stop = () => {
        drag.current = null;
        document.documentElement.style.cursor = cursor;
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", stop);
        window.removeEventListener("pointercancel", stop);
        window.removeEventListener("keydown", keys, true);
      };
      const keys = (e) => {
        if (e.key !== "Escape") return;
        e.preventDefault();
        e.stopPropagation();
        stop();
        if (last !== from || empty) onChange(empty ? void 0 : from);
      };
      document.documentElement.style.cursor = "ew-resize";
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", stop);
      window.addEventListener("pointercancel", stop);
      window.addEventListener("keydown", keys, true);
      drag.current = stop;
    };
    const handle = scrub ? /* @__PURE__ */ jsx(
      "span",
      {
        "aria-hidden": "true",
        "data-scrub": "",
        onPointerDown: startScrub,
        className: cn(
          "flex h-full shrink-0 touch-none select-none items-center rounded-full text-muted-foreground",
          !off && "cursor-ew-resize hover:text-foreground",
          scrubLabel != null ? cn("whitespace-nowrap font-medium", sm ? "pl-2.5 pr-1 text-xs" : "pl-3.5 pr-1.5 text-ui") : sm ? "pl-2 pr-1" : "pl-3 pr-1"
        ),
        children: scrubLabel ?? /* @__PURE__ */ jsx(MoveHorizontal, { className: sm ? "size-3" : "size-3.5" })
      }
    ) : null;
    return /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
      /* @__PURE__ */ jsxs("div", { className: cn(fieldBoxClass({ size, invalid, disabled }), className), children: [
        steppers ? /* @__PURE__ */ jsx(IconAction, { label: labels?.decrement ?? "Decrease", onClick: () => bump(-1), disabled: off || atMin, className: sm ? "mx-0.5" : "mx-1", children: /* @__PURE__ */ jsx(Minus, { "aria-hidden": true }) }) : null,
        handle,
        /* @__PURE__ */ jsx(
          "input",
          {
            ref,
            id: fieldId,
            type: "number",
            inputMode: decimals(step) ? "decimal" : "numeric",
            value: draft ?? (typeof value === "number" ? value : ""),
            onChange: (e) => {
              const text = e.target.value;
              const n = Number(text);
              if (allowEmpty && text === "") {
                if (e.target.validity.badInput) return setDraft("");
                setDraft(void 0);
                return onChange(void 0);
              }
              if (text !== "" && min != null && min > 0 && n >= 0 && n < min) return setDraft(text);
              setDraft(void 0);
              onChange(text === "" ? base : clamp(n));
            },
            onBlur: (e) => {
              if (draft !== void 0) {
                setDraft(void 0);
                onChange(draft === "" ? void 0 : clamp(Number(draft)));
              }
              onBlur?.(e);
            },
            onKeyDown: (e) => {
              onKeyDown?.(e);
              if (e.defaultPrevented || off || !e.shiftKey && !empty || e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
              e.preventDefault();
              setDraft(void 0);
              bump(e.key === "ArrowUp" ? 10 : -10);
            },
            min,
            max,
            step,
            disabled,
            readOnly,
            "aria-label": ariaLabel ?? (typeof scrubLabel === "string" && !field ? scrubLabel : void 0),
            "aria-invalid": invalid || void 0,
            "aria-required": field?.required || void 0,
            "aria-describedby": describedByIds,
            className: cn(
              "yunui-number h-full w-full min-w-0 bg-transparent px-1 outline-none",
              sm ? "text-base md:text-xs tabular-nums" : "text-base md:text-sm",
              scrub ? "text-right" : "text-center",
              !steppers && !unit && (sm ? "pr-2.5" : "pr-3.5")
            ),
            ...props
          }
        ),
        unit ? /* @__PURE__ */ jsx("span", { id: unitId, className: cn("shrink-0 text-muted-foreground", sm ? "text-2xs" : "text-xs", !steppers && (sm ? "pr-2.5" : "pr-3.5")), children: unit }) : null,
        steppers ? /* @__PURE__ */ jsx(IconAction, { label: labels?.increment ?? "Increase", onClick: () => bump(1), disabled: off || atMax, className: sm ? "mx-0.5" : "mx-1", children: /* @__PURE__ */ jsx(Plus, { "aria-hidden": true }) }) : null
      ] }),
      shownError && /* @__PURE__ */ jsx(FieldError, { id: errorId, children: shownError })
    ] });
  }
); yunuiPart.displayName = "NumberInput"; return yunuiPart; })();

var NumberInput = NumberField;

export { NumberInput };
//# sourceMappingURL=chunk-GRL36XSN.js.map
//# sourceMappingURL=chunk-GRL36XSN.js.map