"use client";
import { IconAction } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import { Info, CheckCircle2, AlertCircle, AlertTriangle, X } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var TONES = {
  info: { box: "surface-info", ink: "text-info", Icon: Info },
  warning: { box: "surface-warning", ink: "text-warning", Icon: AlertTriangle },
  critical: { box: "surface-error", ink: "text-error", Icon: AlertCircle },
  success: { box: "surface-success", ink: "text-success", Icon: CheckCircle2 },
  neutral: { box: "bg-muted border-border", ink: "text-foreground", Icon: Info }
};
function Banner({
  tone = "info",
  icon,
  title,
  description,
  meta,
  actions,
  dismissible,
  onDismiss,
  dismissLabel,
  role,
  className
}) {
  const { box, ink, Icon } = TONES[tone];
  const resolvedIcon = icon === void 0 ? /* @__PURE__ */ jsx(Icon, { size: 16, className: tone === "neutral" ? "text-muted-foreground" : void 0 }) : icon;
  return /* @__PURE__ */ jsxs("div", { role, className: cn("flex items-start gap-3 rounded-2xl border p-3 text-sm", box, className), children: [
    resolvedIcon != null && /* @__PURE__ */ jsx("span", { className: cn("mt-0.5 shrink-0", ink), "aria-hidden": "true", children: resolvedIcon }),
    /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-2", children: [
      /* @__PURE__ */ jsxs("div", { className: "min-w-[10rem] flex-1 break-words", children: [
        /* @__PURE__ */ jsx("span", { className: cn("font-medium", ink), children: title }),
        description && /* @__PURE__ */ jsx("span", { className: "ml-2 text-muted-foreground max-sm:ml-0 max-sm:block", children: description })
      ] }),
      meta != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-2xs text-muted-foreground", children: meta }),
      actions && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-2 max-sm:w-full sm:-my-1 sm:shrink-0", children: actions })
    ] }),
    dismissible && /* @__PURE__ */ jsx(IconAction, { label: dismissLabel ?? "Dismiss", onClick: onDismiss, className: "-my-0.5", children: /* @__PURE__ */ jsx(X, {}) })
  ] });
}

export { Banner };
//# sourceMappingURL=chunk-LYSQN6OD.js.map
//# sourceMappingURL=chunk-LYSQN6OD.js.map