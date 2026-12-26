"use client";
import { useFieldControl } from './chunk-L7S3OPDA.js';
import { IconAction, fieldBoxClass, FieldError } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { EyeOff, Eye } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var PasswordInput = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ className, error, id, labels, disabled, "aria-describedby": describedBy, ...props }, ref) => {
    const [show, setShow] = React.useState(false);
    const { field, id: fieldId, describedBy: described } = useFieldControl({ id, "aria-describedby": describedBy, value: props.value, defaultValue: props.defaultValue, maxLength: props.maxLength });
    const own = field?.messaged ? void 0 : error;
    const invalid = !!error || !!field?.invalid;
    const errorId = own ? `${fieldId}-error` : void 0;
    const describedByIds = [described, errorId].filter(Boolean).join(" ") || void 0;
    return /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsxs(
        "div",
        {
          className: cn(
            fieldBoxClass({ invalid, disabled }),
            className
          ),
          children: [
            /* @__PURE__ */ jsx(
              "input",
              {
                ref,
                id: fieldId,
                type: show ? "text" : "password",
                "aria-invalid": invalid || void 0,
                "aria-required": field?.required || void 0,
                "aria-describedby": describedByIds,
                disabled,
                className: "min-w-0 flex-1 h-full bg-transparent px-3 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
                ...props
              }
            ),
            /* @__PURE__ */ jsx(IconAction, { label: show ? labels?.hide ?? "Hide password" : labels?.show ?? "Show password", "aria-pressed": show, tabIndex: -1, disabled, onClick: () => setShow((s) => !s), className: "mr-1.5", children: show ? /* @__PURE__ */ jsx(EyeOff, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Eye, { "aria-hidden": true }) })
          ]
        }
      ),
      own && /* @__PURE__ */ jsx(FieldError, { id: errorId, children: own })
    ] });
  }
); yunuiPart.displayName = "PasswordInput"; return yunuiPart; })();


export { PasswordInput };
//# sourceMappingURL=chunk-QVRQF6EY.js.map
//# sourceMappingURL=chunk-QVRQF6EY.js.map