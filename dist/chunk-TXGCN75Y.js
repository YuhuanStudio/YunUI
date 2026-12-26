"use client";
import { Label } from './chunk-6Q4BGIBB.js';
import { FieldContext } from './chunk-L7S3OPDA.js';
import { FieldError } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var tooMany = (left) => left < 0 ? `${-left} ${left === -1 ? "character" : "characters"} too many` : `${left} ${left === 1 ? "character" : "characters"} left`;
var Field = /* @__PURE__ */ React.forwardRef(function Field2({ label, hint, error, required = false, optional = false, count: counting = false, maxLength, layout = "stacked", action, id, labels, children, className, onInput, ...props }, ref) {
  const count = !!counting;
  const auto = React.useId();
  const [adopted, setAdopted] = React.useState();
  const controlId = adopted ?? id ?? auto;
  const labelId = `${auto}-label`;
  const [text, setText] = React.useState({ length: 0, max: void 0 });
  const report = React.useCallback((length, max2) => setText((was) => was.length === length && was.max === max2 ? was : { length, max: max2 }), []);
  const invalid = !!error;
  const max = maxLength ?? text.max;
  const over = count && max !== void 0 && text.length > max;
  const messageId = error ? `${auto}-error` : hint != null ? `${auto}-hint` : void 0;
  const describedBy = [messageId, count ? `${auto}-count` : void 0].filter(Boolean).join(" ") || void 0;
  const value = React.useMemo(
    () => ({ id: controlId, labelId, describedBy, invalid: invalid || over, messaged: invalid, required, report: count ? report : void 0, adopt: setAdopted }),
    [controlId, labelId, describedBy, invalid, over, required, count, report]
  );
  const near = count && max !== void 0 && max - text.length <= Math.max(1, Math.floor(max / 10));
  const message = error ? /* @__PURE__ */ jsx(FieldError, { id: messageId, children: error }) : hint != null ? /* @__PURE__ */ jsx("p", { id: messageId, className: "m-0 mt-1.5 text-xs text-muted-foreground", children: hint }) : null;
  const calm = counting !== "always" && !(max !== void 0 && text.length >= max * 0.8);
  const tally = count ? /* @__PURE__ */ jsx("span", { id: `${auto}-count`, "data-over": over || void 0, className: cn("shrink-0 text-xs leading-4 tabular-nums", over ? "text-error" : "text-muted-foreground", calm && "invisible group-focus-within/field:visible"), children: labels?.count?.(text.length, max) ?? (max === void 0 ? String(text.length) : `${text.length}/${max}`) }) : null;
  const foot = message == null ? null : /* @__PURE__ */ jsxs("div", { className: "flex items-end justify-between gap-3", children: [
    /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1", children: message }),
    tally
  ] });
  const end = message == null ? tally : null;
  const name = /* @__PURE__ */ jsxs(Label, { id: labelId, htmlFor: controlId, size: "sm", className: cn("min-w-0 text-foreground", layout !== "stacked" && "mb-0 leading-5"), children: [
    label,
    required ? /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "ml-0.5 text-error", children: "*" }) : null,
    optional && !required ? /* @__PURE__ */ jsx("span", { className: "ml-1.5 text-xs font-normal text-muted-foreground", children: labels?.optional ?? "Optional" }) : null
  ] });
  const control = /* @__PURE__ */ jsx(FieldContext.Provider, { value, children: typeof children === "function" ? children({ id: controlId, "aria-describedby": describedBy, "aria-invalid": invalid || over ? true : void 0, "aria-required": required || void 0 }) : children });
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ...props,
      ref,
      "data-yunui": "field",
      className: cn("group/field min-w-0", className),
      onInput: (event) => {
        onInput?.(event);
        const target = event.target;
        if (count && target.id === controlId && typeof target.value === "string") report(target.value.length, target.maxLength > 0 ? target.maxLength : text.max);
      },
      children: [
        layout === "stacked" ? /* @__PURE__ */ jsxs(Fragment, { children: [
          action != null || end != null ? /* @__PURE__ */ jsxs("div", { className: "flex items-baseline justify-between gap-3", children: [
            name,
            /* @__PURE__ */ jsxs("span", { className: "flex shrink-0 items-baseline gap-3 text-xs", children: [
              end,
              action
            ] })
          ] }) : name,
          control,
          foot
        ] }) : layout === "row" ? (
          // the control is centred on the label's first line, however many lines follow it
          /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-4 py-2", children: [
            /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
              name,
              foot
            ] }),
            /* @__PURE__ */ jsxs("span", { className: "flex h-5 shrink-0 items-center gap-3", children: [
              end,
              action,
              control
            ] })
          ] })
        ) : /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2.5", children: [
          /* @__PURE__ */ jsx("span", { className: "flex h-5 shrink-0 items-center", children: control }),
          /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
            name,
            foot
          ] }),
          end,
          action
        ] }),
        near ? /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: (labels?.left ?? tooMany)(max - text.length) }) : /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only" })
      ]
    }
  );
});

export { Field };
//# sourceMappingURL=chunk-TXGCN75Y.js.map
//# sourceMappingURL=chunk-TXGCN75Y.js.map