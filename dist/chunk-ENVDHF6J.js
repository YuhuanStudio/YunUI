"use client";
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import { AlertCircle } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var Textarea = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(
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
            "w-full px-4 py-3 bg-background border border-border rounded-xl text-base md:text-sm outline-none transition-colors resize-none",
            "placeholder:text-muted-foreground",
            "focus:border-ring focus:ring-2 focus:ring-ring/20",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            error ? "border-(--error) focus:border-(--error)" : "border-border",
            className
          ),
          ...props
        }
      ),
      error && /* @__PURE__ */ jsxs("p", { id: errorId, className: "mt-1.5 flex items-start gap-1 text-xs leading-4 text-error", children: [
        /* @__PURE__ */ jsx(AlertCircle, { "aria-hidden": "true", className: "mt-px size-3 shrink-0" }),
        error
      ] })
    ] });
  }
); c.displayName = "Textarea"; return c; })();


export { Textarea };
//# sourceMappingURL=chunk-ENVDHF6J.js.map
//# sourceMappingURL=chunk-ENVDHF6J.js.map