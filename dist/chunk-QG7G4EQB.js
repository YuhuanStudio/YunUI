"use client";
import { fieldClass, FieldError } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var Textarea = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ className, error, id, "aria-describedby": describedBy, ...props }, ref) => {
    const reactId = React.useId();
    const fieldId = id ?? reactId;
    const errorId = error ? `${fieldId}-error` : void 0;
    const describedByIds = [describedBy, errorId].filter(Boolean).join(" ") || void 0;
    return /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx(
        "textarea",
        {
          ref,
          id: fieldId,
          "aria-invalid": error ? true : void 0,
          "aria-describedby": describedByIds,
          className: cn(
            fieldClass({ invalid: !!error }),
            "h-auto resize-none rounded-2xl py-2",
            className
          ),
          ...props
        }
      ),
      error && /* @__PURE__ */ jsx(FieldError, { id: errorId, children: error })
    ] });
  }
); yunuiPart.displayName = "Textarea"; return yunuiPart; })();


export { Textarea };
//# sourceMappingURL=chunk-QG7G4EQB.js.map
//# sourceMappingURL=chunk-QG7G4EQB.js.map