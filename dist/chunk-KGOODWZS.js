"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { X, Info, CheckCircle2, AlertCircle, AlertTriangle } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

var TONES = {
  // Token-driven, matching Alert/Badge: the raw `blue/amber/red/green-500`
  // palette these used to carry is not the same colour as `--info`/`--warning`/
  // `--error`/`--success`, so a Banner and an Alert reading the same severity
  // rendered as two different hues and neither followed a brand theme.
  info: {
    bg: "bg-info-soft",
    border: "border-info-soft",
    text: "text-info",
    icon: "text-info",
    dismissHover: "hover:bg-info-soft",
    defaultIcon: /* @__PURE__ */ jsx(Info, { size: 16 })
  },
  warning: {
    bg: "bg-warning-soft",
    border: "border-warning-soft",
    text: "text-warning",
    icon: "text-warning",
    dismissHover: "hover:bg-warning-soft",
    defaultIcon: /* @__PURE__ */ jsx(AlertTriangle, { size: 16 })
  },
  critical: {
    bg: "bg-error-soft",
    border: "border-error-soft",
    text: "text-error",
    icon: "text-error",
    dismissHover: "hover:bg-error-soft",
    defaultIcon: /* @__PURE__ */ jsx(AlertCircle, { size: 16 })
  },
  success: {
    bg: "bg-success-soft",
    border: "border-success-soft",
    text: "text-success",
    icon: "text-success",
    dismissHover: "hover:bg-success-soft",
    defaultIcon: /* @__PURE__ */ jsx(CheckCircle2, { size: 16 })
  },
  neutral: {
    bg: "bg-muted/40",
    border: "border-border",
    text: "text-foreground",
    icon: "text-muted-foreground",
    dismissHover: "hover:bg-muted",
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
  return /* @__PURE__ */ jsx("div", { role, className: cn("card", t.bg, t.border, className), children: /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5", children: [
    resolvedIcon != null && /* @__PURE__ */ jsx("span", { className: cn("shrink-0", t.icon), "aria-hidden": "true", children: resolvedIcon }),
    /* @__PURE__ */ jsxs("div", { className: "min-w-[10rem] flex-1", children: [
      /* @__PURE__ */ jsx("span", { className: cn("text-sm font-medium", t.text), children: title }),
      description && /* @__PURE__ */ jsx("span", { className: cn("text-sm ml-2 hidden sm:inline opacity-70", t.text), children: description })
    ] }),
    meta != null && /* @__PURE__ */ jsx("span", { className: "text-[10px] text-muted-foreground shrink-0", children: meta }),
    actions && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-2 max-sm:w-full sm:shrink-0", children: actions }),
    dismissible && /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        onClick: onDismiss,
        "aria-label": dismissLabel,
        className: cn("p-1 rounded-lg transition-colors shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring", t.dismissHover),
        children: /* @__PURE__ */ jsx(X, { size: 14, className: "text-muted-foreground/70" })
      }
    )
  ] }) });
}

export { Banner };
//# sourceMappingURL=chunk-KGOODWZS.js.map
//# sourceMappingURL=chunk-KGOODWZS.js.map