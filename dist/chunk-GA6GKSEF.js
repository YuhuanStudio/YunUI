"use client";
import { ErrorDetails } from './chunk-6UZTMTAI.js';
import { Button } from './chunk-S4D5EDBC.js';
import { SpinnerGlyph, Spinner } from './chunk-VPG4NJSG.js';
import { cn } from './chunk-QPQLRDFA.js';
import { AlertCircle } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

var ROOM = {
  line: "min-h-9 flex-row gap-2 px-3 py-2",
  panel: "flex-col px-4 py-5",
  section: "flex-col px-4 py-12",
  screen: "min-h-dvh w-full flex-col px-4"
};
function StateMessage({
  status = "empty",
  title,
  description,
  icon,
  action,
  onRetry,
  retryLabel = "Retry",
  retrying,
  size = "section",
  details,
  detailsLabels,
  as: Title = "div",
  className,
  children,
  ...props
}) {
  const line = size === "line";
  const said = title != null || description != null;
  const mark = status === "loading" ? said ? /* @__PURE__ */ jsx(SpinnerGlyph, { className: cn("shrink-0 text-muted-foreground", line ? "size-4" : "size-6") }) : /* @__PURE__ */ jsx(Spinner, { size: line ? "sm" : "md" }) : line ? icon ?? (status === "error" ? /* @__PURE__ */ jsx(AlertCircle, { size: 14, "aria-hidden": true }) : null) : (icon != null || status === "error") && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("flex shrink-0 text-muted-foreground [&_svg]:size-4", size !== "panel" && "[&_svg]:size-5", status === "error" && "text-error"), children: icon ?? /* @__PURE__ */ jsx(AlertCircle, {}) });
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-yunui": "state-message",
      "data-status": status,
      "data-size": size,
      role: status === "error" ? "alert" : status === "loading" && said ? "status" : void 0,
      "aria-busy": status === "loading" || void 0,
      className: cn("mx-auto flex w-full items-center justify-center text-center", ROOM[size], line && !!details && "flex-wrap", !line && "max-w-(--state-width,24rem) gap-2", size === "screen" && "max-w-none", className),
      ...props,
      children: [
        mark,
        (title != null || description != null) && /* @__PURE__ */ jsxs("div", { className: cn("min-w-0 max-w-(--state-width,24rem)", line && "flex flex-wrap items-baseline gap-x-2"), children: [
          title != null && /* @__PURE__ */ jsx(Title, { className: cn("m-0 break-words", !line && "text-balance", line || status === "loading" ? "text-ui text-muted-foreground" : size === "panel" ? "text-ui font-medium text-foreground" : "text-sm font-medium text-foreground", line && status === "error" && "text-error"), children: title }),
          description != null && /* @__PURE__ */ jsx("p", { className: cn("m-0 text-muted-foreground", size === "panel" || line ? "text-xs" : "text-ui", !line && "text-balance", !line && title != null && "mt-0.5"), children: description })
        ] }),
        /* @__PURE__ */ jsx(ErrorDetails, { details, labels: detailsLabels, className: line ? "basis-full text-center" : "max-w-(--state-width,24rem) text-center" }),
        children,
        (action != null || onRetry) && /* @__PURE__ */ jsxs("div", { className: cn("flex items-center gap-2", !line && "mt-1"), children: [
          onRetry && /* @__PURE__ */ jsx(Button, { type: "button", variant: "outline", size: "sm", onClick: onRetry, disabled: retrying, children: retryLabel }),
          action
        ] })
      ]
    }
  );
}

export { StateMessage };
//# sourceMappingURL=chunk-GA6GKSEF.js.map
//# sourceMappingURL=chunk-GA6GKSEF.js.map