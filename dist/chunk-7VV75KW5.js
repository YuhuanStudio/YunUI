"use client";
import { IconAction } from './chunk-MNURJOQA.js';
import { useYunUI } from './chunk-5BLBDAAO.js';
import { withEnglish } from './chunk-TAFMRKUF.js';
import { cn } from './chunk-B6TUHL4I.js';
import { Info, AlertCircle, AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

var TONES = {
  info: { box: "bg-muted", ink: "text-info", Icon: Info },
  success: { box: "bg-muted", ink: "text-success", Icon: CheckCircle2 },
  warning: { box: "bg-muted", ink: "text-warning", Icon: AlertTriangle },
  error: { box: "surface-error", ink: "text-error", Icon: AlertCircle },
  accent: { box: "bg-muted", ink: "text-[color:var(--accent-ink,var(--accent))]", Icon: AlertCircle },
  neutral: { box: "bg-muted", ink: "text-muted-foreground", Icon: Info }
};
function Alert({ className, variant = "info", title, icon, meta, actions, onDismiss, dismissLabel, titleInline = false, kindLabel, children, ...props }) {
  const { box, ink, Icon } = TONES[variant];
  const t = withEnglish(useYunUI().useT("common.status"), "common.status");
  const resolvedIcon = icon === void 0 ? /* @__PURE__ */ jsx(Icon, { className: "size-4" }) : icon;
  const said = /* @__PURE__ */ jsxs("span", { className: "sr-only", children: [
    kindLabel ?? t(variant),
    ": "
  ] });
  const role = "role" in props ? props.role : variant === "error" || variant === "warning" ? "alert" : "status";
  const row = titleInline || meta != null || !!actions;
  const text = titleInline ? /* @__PURE__ */ jsxs(Fragment, { children: [
    said,
    /* @__PURE__ */ jsx("span", { className: "font-medium", children: title }),
    children && /* @__PURE__ */ jsx("span", { className: cn("ml-2 max-sm:ml-0 max-sm:block", variant === "error" ? "text-soft" : "text-muted-foreground"), children })
  ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
    title ? /* @__PURE__ */ jsxs("p", { className: "m-0 font-medium", children: [
      said,
      title
    ] }) : said,
    children && /* @__PURE__ */ jsx("div", { className: cn(title && "mt-0.5"), children })
  ] });
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ...props,
      role,
      className: cn("flex p-3 text-sm text-foreground", title && children && !titleInline ? "rounded-2xl" : "rounded-xl", titleInline ? "items-start gap-3" : "gap-2", box, className),
      children: [
        resolvedIcon && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("mt-0.5 shrink-0", ink), children: resolvedIcon }),
        row ? /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-2", children: [
          /* @__PURE__ */ jsx("div", { className: "min-w-[10rem] flex-1 break-words", children: text }),
          meta != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-2xs text-muted-foreground", children: meta }),
          actions && /* @__PURE__ */ jsx("div", { className: cn("flex flex-wrap items-center gap-2 sm:-my-1 sm:shrink-0", !titleInline && "max-sm:w-full"), children: actions })
        ] }) : /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1 break-words", children: text }),
        onDismiss && /* @__PURE__ */ jsx(IconAction, { label: dismissLabel ?? t("dismiss"), onClick: onDismiss, className: "-my-0.5", children: /* @__PURE__ */ jsx(X, {}) })
      ]
    }
  );
}

export { Alert };
//# sourceMappingURL=chunk-7VV75KW5.js.map
//# sourceMappingURL=chunk-7VV75KW5.js.map