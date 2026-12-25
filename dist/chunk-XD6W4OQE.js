"use client";
import { fieldClass, FieldError } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var Input = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ className, icon, error, id, "aria-describedby": describedBy, ...props }, ref) => {
    const reactId = React.useId();
    const fieldId = id ?? reactId;
    const errorId = error ? `${fieldId}-error` : void 0;
    const describedByIds = [describedBy, errorId].filter(Boolean).join(" ") || void 0;
    return /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsxs("div", { className: "relative", children: [
        icon && /* @__PURE__ */ jsx("div", { "aria-hidden": "true", className: "absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground", children: icon }),
        /* @__PURE__ */ jsx(
          "input",
          {
            ref,
            id: fieldId,
            "aria-invalid": error ? true : void 0,
            "aria-describedby": describedByIds,
            className: cn(
              fieldClass({ invalid: !!error }),
              icon && "pl-9",
              className
            ),
            ...props
          }
        )
      ] }),
      error && /* @__PURE__ */ jsx(FieldError, { id: errorId, children: error })
    ] });
  }
); yunuiPart.displayName = "Input"; return yunuiPart; })();


export { Input };
//# sourceMappingURL=chunk-XD6W4OQE.js.map
//# sourceMappingURL=chunk-XD6W4OQE.js.map