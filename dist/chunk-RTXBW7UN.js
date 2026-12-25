"use client";
import { Spinner } from './chunk-5FCHPPN4.js';
import { Button } from './chunk-EYNCFHRI.js';
import { cn } from './chunk-HB7CGNBN.js';
import { AlertCircle } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function PageLoadingState({ message, compact }) {
  return /* @__PURE__ */ jsxs("div", { className: cn("flex items-center justify-center", compact ? "py-5" : "py-16"), children: [
    /* @__PURE__ */ jsx(Spinner, { size: compact ? "md" : "lg" }),
    message && /* @__PURE__ */ jsx("span", { className: "ml-3 text-muted-foreground", children: message })
  ] });
}
function PageErrorState({ message, onRetry, retryLabel = "Retry", compact }) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: "alert",
      className: cn("mx-auto flex w-full max-w-sm flex-col items-center justify-center px-4 text-center", compact ? "py-5" : "py-12"),
      children: [
        /* @__PURE__ */ jsx("span", { className: "mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-error-soft", children: /* @__PURE__ */ jsx(AlertCircle, { size: 20, className: "text-error", "aria-hidden": "true" }) }),
        /* @__PURE__ */ jsx("div", { className: "max-w-full text-sm font-medium leading-6 text-foreground", children: message }),
        onRetry && /* @__PURE__ */ jsx(
          Button,
          {
            type: "button",
            variant: "outline",
            size: "sm",
            onClick: onRetry,
            className: "mt-4 min-w-20",
            children: retryLabel
          }
        )
      ]
    }
  );
}
function PageEmptyState({ icon: Icon, title, description, action, compact }) {
  return /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col items-center justify-center text-center", compact ? "py-5" : "py-16"), children: [
    Icon && /* @__PURE__ */ jsx("span", { className: cn("mb-3 flex items-center justify-center rounded-xl bg-tile text-muted-foreground", compact ? "size-9" : "size-11"), children: /* @__PURE__ */ jsx(Icon, { size: compact ? 18 : 22, "aria-hidden": "true" }) }),
    /* @__PURE__ */ jsx("div", { className: "font-medium mb-1", children: title }),
    description && /* @__PURE__ */ jsx("div", { className: "text-caption", children: description }),
    action && /* @__PURE__ */ jsx("div", { className: "mt-4", children: action })
  ] });
}

export { PageEmptyState, PageErrorState, PageLoadingState };
//# sourceMappingURL=chunk-RTXBW7UN.js.map
//# sourceMappingURL=chunk-RTXBW7UN.js.map