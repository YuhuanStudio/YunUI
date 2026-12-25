"use client";
import { IconAction, fieldBoxClass, FieldError } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { EyeOff, Eye } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var PasswordInput = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ className, error, id, labels, disabled, "aria-describedby": describedBy, ...props }, ref) => {
    const [show, setShow] = React.useState(false);
    const reactId = React.useId();
    const fieldId = id ?? reactId;
    const errorId = error ? `${fieldId}-error` : void 0;
    const describedByIds = [describedBy, errorId].filter(Boolean).join(" ") || void 0;
    return /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsxs(
        "div",
        {
          className: cn(
            fieldBoxClass({ invalid: !!error, disabled }),
            className
          ),
          children: [
            /* @__PURE__ */ jsx(
              "input",
              {
                ref,
                id: fieldId,
                type: show ? "text" : "password",
                "aria-invalid": error ? true : void 0,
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
      error && /* @__PURE__ */ jsx(FieldError, { id: errorId, children: error })
    ] });
  }
); yunuiPart.displayName = "PasswordInput"; return yunuiPart; })();


export { PasswordInput };
//# sourceMappingURL=chunk-3MYDUGWS.js.map
//# sourceMappingURL=chunk-3MYDUGWS.js.map