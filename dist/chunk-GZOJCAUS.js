"use client";
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import { EyeOff, Eye, AlertCircle } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var PasswordInput = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(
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
            "flex items-center h-10 rounded-xl border border-border bg-background transition-colors",
            "focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20",
            error ? "border-(--error) focus:border-(--error)" : "border-border",
            disabled && "opacity-50",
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
                className: "min-w-0 flex-1 h-full bg-transparent rounded-xl px-4 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
                ...props
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setShow((s) => !s),
                "aria-label": show ? labels?.hide ?? "Hide password" : labels?.show ?? "Show password",
                "aria-pressed": show,
                tabIndex: -1,
                disabled,
                className: "shrink-0 px-3 text-muted-foreground hover:text-foreground rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                children: show ? /* @__PURE__ */ jsx(EyeOff, { className: "w-4 h-4" }) : /* @__PURE__ */ jsx(Eye, { className: "w-4 h-4" })
              }
            )
          ]
        }
      ),
      error && /* @__PURE__ */ jsxs("p", { id: errorId, className: "mt-1.5 flex items-start gap-1 text-xs leading-4 text-error", children: [
        /* @__PURE__ */ jsx(AlertCircle, { "aria-hidden": "true", className: "mt-px size-3 shrink-0" }),
        error
      ] })
    ] });
  }
); c.displayName = "PasswordInput"; return c; })();


export { PasswordInput };
//# sourceMappingURL=chunk-GZOJCAUS.js.map
//# sourceMappingURL=chunk-GZOJCAUS.js.map