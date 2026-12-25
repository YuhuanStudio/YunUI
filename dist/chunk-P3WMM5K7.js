"use client";
import { fieldClass, IconAction } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { Search, X } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var SearchInput = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ className, value, onChange, clearable = true, clearLabel, disabled, size = "md", ...props }, ref) => {
    const innerRef = React.useRef(null);
    const setRef = React.useCallback(
      (node) => {
        innerRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref]
    );
    const showClear = clearable && !!value && !disabled;
    const handleClear = () => {
      onChange?.("");
      innerRef.current?.focus();
    };
    const sm = size === "sm";
    return /* @__PURE__ */ jsxs("div", { className: "relative", children: [
      /* @__PURE__ */ jsx(
        Search,
        {
          "aria-hidden": "true",
          className: cn(
            "absolute top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none",
            sm ? "left-2 size-3.5" : "left-3 size-4"
          )
        }
      ),
      /* @__PURE__ */ jsx(
        "input",
        {
          ref: setRef,
          type: "text",
          role: "searchbox",
          "aria-label": props.placeholder,
          value,
          onChange: (e) => onChange?.(e.target.value),
          disabled,
          className: cn(
            fieldClass({ size }),
            sm ? "pl-7" : "pl-9",
            showClear && (sm ? "pr-7" : "pr-9"),
            className
          ),
          ...props
        }
      ),
      showClear && /* @__PURE__ */ jsx(IconAction, { label: clearLabel ?? "Clear search", onClick: handleClear, className: cn("absolute top-1/2 -translate-y-1/2", sm ? "right-0.5" : "right-1.5"), children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) })
    ] });
  }
); yunuiPart.displayName = "SearchInput"; return yunuiPart; })();


export { SearchInput };
//# sourceMappingURL=chunk-P3WMM5K7.js.map
//# sourceMappingURL=chunk-P3WMM5K7.js.map