"use client";
import { useKeptRef } from './chunk-OBMVXKQI.js';
import { useFieldControl } from './chunk-L7S3OPDA.js';
import { IconAction, fieldBoxClass, fieldClass, FieldError } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { X } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function write(input, text) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, text);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}
var Input = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef((all, ref) => {
  const { className, icon, error, id, prefix, unit, suffix, clearable, clearLabel, onChange, "aria-describedby": describedBy, ...props } = all;
  const boxed = "prefix" in all || "unit" in all || "suffix" in all || !!clearable;
  const { field, id: fieldId, describedBy: described } = useFieldControl({ id, "aria-describedby": describedBy, value: props.value, defaultValue: props.defaultValue, maxLength: props.maxLength });
  const own = field?.messaged ? void 0 : error;
  const invalid = !!error || !!field?.invalid;
  const errorId = own ? `${fieldId}-error` : void 0;
  const prefixId = prefix ? `${fieldId}-prefix` : void 0;
  const unitId = unit ? `${fieldId}-unit` : void 0;
  const describedByIds = [described, prefixId, unitId, errorId].filter(Boolean).join(" ") || void 0;
  const node = React.useRef(null);
  const setRef = useKeptRef(node, ref);
  const [typed, setTyped] = React.useState(() => String(props.defaultValue ?? "") !== "");
  const filled = props.value !== void 0 ? String(props.value) !== "" : typed;
  const input = (inner) => /* @__PURE__ */ jsx(
    "input",
    {
      ref: setRef,
      id: fieldId,
      "aria-invalid": invalid || void 0,
      "aria-required": field?.required || void 0,
      "aria-describedby": describedByIds,
      className: inner,
      onChange: clearable ? (event) => {
        setTyped(event.target.value !== "");
        onChange?.(event);
      } : onChange,
      ...props
    }
  );
  const words = "shrink-0 select-none whitespace-nowrap text-muted-foreground";
  return /* @__PURE__ */ jsxs("div", { children: [
    boxed ? /* @__PURE__ */ jsxs(
      "div",
      {
        "data-yunui": "input-box",
        onMouseDown: (event) => {
          if (event.target.closest("input,button,a,[role=button]")) return;
          event.preventDefault();
          node.current?.focus();
        },
        className: cn(fieldBoxClass({ invalid, disabled: props.disabled }), "cursor-text", !invalid && !props.disabled && "hover:not-focus-within:border-edge", className),
        children: [
          icon && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "flex shrink-0 pl-3 text-muted-foreground", children: icon }),
          prefix ? /* @__PURE__ */ jsx("span", { id: prefixId, className: cn(words, icon ? "pl-2" : "pl-3.5"), children: prefix }) : null,
          input(cn(
            "h-full w-full min-w-0 flex-1 rounded-[inherit] bg-transparent outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
            prefix ? "pl-1" : icon ? "pl-2" : "pl-3.5",
            "pr-1.5"
          )),
          clearable && // kept in its place while empty, so that the text never shifts
          /* @__PURE__ */ jsx(
            IconAction,
            {
              label: clearLabel ?? "Clear",
              disabled: props.disabled || props.readOnly,
              onClick: () => {
                write(node.current, "");
                node.current.focus();
              },
              className: cn("mr-1", !filled && "invisible"),
              children: /* @__PURE__ */ jsx(X, { "aria-hidden": true })
            }
          ),
          unit ? /* @__PURE__ */ jsx("span", { id: unitId, className: cn(words, "text-xs", suffix ? "pr-2" : "pr-3.5"), children: unit }) : null,
          typeof suffix === "string" || typeof suffix === "number" ? /* @__PURE__ */ jsx("span", { className: cn(words, "pr-3.5 text-xs"), children: suffix }) : suffix ? /* @__PURE__ */ jsx("span", { className: "flex shrink-0 items-center gap-1 pr-1", children: suffix }) : !unit && /* @__PURE__ */ jsx("span", { className: "w-1.5 shrink-0" })
        ]
      }
    ) : (
      // Keep positioned adornments relative to the field itself. The error row changes the outer
      // wrapper's height and must never move an icon away from the input's vertical centre.
      /* @__PURE__ */ jsxs("div", { className: "relative", children: [
        icon && /* @__PURE__ */ jsx("div", { "aria-hidden": "true", className: "absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground", children: icon }),
        input(cn(fieldClass({ invalid }), icon && "pl-9", className))
      ] })
    ),
    own && /* @__PURE__ */ jsx(FieldError, { id: errorId, children: own })
  ] });
}); yunuiPart.displayName = "Input"; return yunuiPart; })();


export { Input };
//# sourceMappingURL=chunk-EUSU4WPY.js.map
//# sourceMappingURL=chunk-EUSU4WPY.js.map