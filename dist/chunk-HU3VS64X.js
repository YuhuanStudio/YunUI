"use client";
import { IconAction } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import { Info, AlertCircle, AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var TONES = {
  info: { box: "surface-info", ink: "text-info", Icon: Info },
  success: { box: "surface-success", ink: "text-success", Icon: CheckCircle2 },
  warning: { box: "surface-warning", ink: "text-warning", Icon: AlertTriangle },
  error: { box: "surface-error", ink: "text-error", Icon: AlertCircle },
  accent: { box: "bg-accent-soft border-accent-soft", ink: "text-[color:var(--accent-ink,var(--accent))]", Icon: AlertCircle },
  // Quiet notice: the surface and text of the page, for states that are information, not a signal.
  neutral: { box: "bg-muted border-border", ink: "text-foreground", Icon: Info }
};
function Alert({ className, variant = "info", title, icon, meta, actions, onDismiss, dismissLabel, titleInline = false, children, ...props }) {
  const { box, ink, Icon } = TONES[variant];
  const resolvedIcon = icon === void 0 ? /* @__PURE__ */ jsx(Icon, { className: cn("size-4", variant === "neutral" && "text-muted-foreground") }) : icon;
  const role = "role" in props ? props.role : variant === "error" || variant === "warning" ? "alert" : "status";
  const row = titleInline || meta != null || !!actions;
  const text = titleInline ? /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { className: cn("font-medium", ink), children: title }),
    children && /* @__PURE__ */ jsx("span", { className: "ml-2 text-muted-foreground max-sm:ml-0 max-sm:block", children })
  ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
    title && /* @__PURE__ */ jsx("p", { className: cn("m-0 font-medium", ink), children: title }),
    children && /* @__PURE__ */ jsx("div", { className: cn(title && "mt-0.5"), children })
  ] });
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ...props,
      role,
      className: cn("flex rounded-2xl border p-3 text-sm text-foreground", titleInline ? "items-start gap-3" : "gap-2", box, className),
      children: [
        resolvedIcon && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("mt-0.5 shrink-0", ink), children: resolvedIcon }),
        row ? /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-2", children: [
          /* @__PURE__ */ jsx("div", { className: "min-w-[10rem] flex-1 break-words", children: text }),
          meta != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-2xs text-muted-foreground", children: meta }),
          actions && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-2 max-sm:w-full sm:-my-1 sm:shrink-0", children: actions })
        ] }) : /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1 break-words", children: text }),
        onDismiss && /* @__PURE__ */ jsx(IconAction, { label: dismissLabel ?? "Dismiss", onClick: onDismiss, className: "-my-0.5", children: /* @__PURE__ */ jsx(X, {}) })
      ]
    }
  );
}

export { Alert };
//# sourceMappingURL=chunk-HU3VS64X.js.map
//# sourceMappingURL=chunk-HU3VS64X.js.map