"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { X, Info, CheckCircle2, AlertCircle, AlertTriangle } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

var TONES = {
  // Token-driven, matching Alert/Badge: the raw `blue/amber/red/green-500`
  // palette these used to carry is not the same colour as `--info`/`--warning`/
  // `--error`/`--success`, so a Banner and an Alert reading the same severity
  // rendered as two different hues and neither followed a brand theme.
  info: {
    bg: "surface-info",
    border: "border",
    text: "text-info",
    icon: "text-info",
    dismissHover: "hover:bg-info-soft",
    defaultIcon: /* @__PURE__ */ jsx(Info, { size: 16 })
  },
  warning: {
    bg: "surface-warning",
    border: "border",
    text: "text-warning",
    icon: "text-warning",
    dismissHover: "hover:bg-warning-soft",
    defaultIcon: /* @__PURE__ */ jsx(AlertTriangle, { size: 16 })
  },
  critical: {
    bg: "surface-error",
    border: "border",
    text: "text-error",
    icon: "text-error",
    dismissHover: "hover:bg-error-soft",
    defaultIcon: /* @__PURE__ */ jsx(AlertCircle, { size: 16 })
  },
  success: {
    bg: "surface-success",
    border: "border",
    text: "text-success",
    icon: "text-success",
    dismissHover: "hover:bg-success-soft",
    defaultIcon: /* @__PURE__ */ jsx(CheckCircle2, { size: 16 })
  },
  neutral: {
    bg: "bg-card",
    border: "border-border",
    text: "text-foreground",
    icon: "text-muted-foreground",
    dismissHover: "hover:bg-hover",
    defaultIcon: /* @__PURE__ */ jsx(Info, { size: 16 })
  }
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
  const t = TONES[tone];
  const resolvedIcon = icon === void 0 ? t.defaultIcon : icon;
  return /* @__PURE__ */ jsx("div", { role, className: cn("rounded-xl border", t.bg, t.border, className), children: /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2", children: [
    resolvedIcon != null && /* @__PURE__ */ jsx("span", { className: cn("shrink-0", t.icon), "aria-hidden": "true", children: resolvedIcon }),
    /* @__PURE__ */ jsxs("div", { className: "min-w-[10rem] flex-1", children: [
      /* @__PURE__ */ jsx("span", { className: cn("text-ui font-medium", t.text), children: title }),
      description && /* @__PURE__ */ jsx("span", { className: "ml-2 text-ui text-muted-foreground max-sm:ml-0 max-sm:block", children: description })
    ] }),
    meta != null && /* @__PURE__ */ jsx("span", { className: "text-2xs text-muted-foreground shrink-0", children: meta }),
    actions && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-2 max-sm:w-full sm:shrink-0", children: actions }),
    dismissible && /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        onClick: onDismiss,
        "aria-label": dismissLabel,
        className: cn("inline-flex size-6 items-center justify-center rounded-md transition-colors shrink-0 focus-ring", t.dismissHover),
        children: /* @__PURE__ */ jsx(X, { size: 14, className: "text-muted-foreground" })
      }
    )
  ] }) });
}

export { Banner };
//# sourceMappingURL=chunk-5SNPIU3Y.js.map
//# sourceMappingURL=chunk-5SNPIU3Y.js.map