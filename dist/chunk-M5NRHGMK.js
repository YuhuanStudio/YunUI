"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { Info, AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function Alert({ className, variant = "info", title, icon, children, ...props }) {
  const styles = {
    info: "bg-[color-mix(in_srgb,var(--info)_6%,var(--bg-card))] border-[color-mix(in_srgb,var(--info)_22%,var(--border-default,var(--border)))]",
    success: "bg-[color-mix(in_srgb,var(--success)_6%,var(--bg-card))] border-[color-mix(in_srgb,var(--success)_22%,var(--border-default,var(--border)))]",
    warning: "bg-[color-mix(in_srgb,var(--warning)_6%,var(--bg-card))] border-[color-mix(in_srgb,var(--warning)_22%,var(--border-default,var(--border)))]",
    error: "bg-[color-mix(in_srgb,var(--error)_6%,var(--bg-card))] border-[color-mix(in_srgb,var(--error)_22%,var(--border-default,var(--border)))]",
    accent: "bg-accent-soft border-accent-soft",
    // Quiet notice: the surface and text of the page, for states that are information, not a signal.
    neutral: "bg-muted border-border"
  };
  const signal = {
    info: "text-info",
    success: "text-success",
    warning: "text-warning",
    error: "text-error",
    accent: "text-accent",
    neutral: "text-foreground"
  };
  const defaultIcon = {
    info: /* @__PURE__ */ jsx(Info, { className: "h-4 w-4" }),
    success: /* @__PURE__ */ jsx(CheckCircle2, { className: "h-4 w-4" }),
    warning: /* @__PURE__ */ jsx(AlertTriangle, { className: "h-4 w-4" }),
    error: /* @__PURE__ */ jsx(AlertCircle, { className: "h-4 w-4" }),
    accent: /* @__PURE__ */ jsx(AlertCircle, { className: "h-4 w-4" }),
    neutral: /* @__PURE__ */ jsx(Info, { className: "h-4 w-4 text-muted-foreground" })
  };
  const resolvedIcon = icon === void 0 ? defaultIcon[variant] : icon;
  const role = variant === "error" || variant === "warning" ? "alert" : "status";
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role,
      className: cn("flex gap-3 rounded-xl border p-3 text-sm text-foreground", styles[variant], className),
      ...props,
      children: [
        resolvedIcon && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("mt-0.5 shrink-0", signal[variant]), children: resolvedIcon }),
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
          title && /* @__PURE__ */ jsx("p", { className: cn("font-medium", signal[variant]), children: title }),
          children && /* @__PURE__ */ jsx("div", { className: cn(title && "mt-0.5", "opacity-90"), children })
        ] })
      ]
    }
  );
}

export { Alert };
//# sourceMappingURL=chunk-M5NRHGMK.js.map
//# sourceMappingURL=chunk-M5NRHGMK.js.map