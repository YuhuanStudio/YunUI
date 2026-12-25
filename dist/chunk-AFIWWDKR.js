"use client";
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from './chunk-CAAJ7LMM.js';
import { cn } from './chunk-HB7CGNBN.js';
import { isValidElement, cloneElement } from 'react';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

var toneColor = {
  neutral: "var(--text-secondary)",
  success: "var(--success)",
  warning: "var(--warning)",
  danger: "var(--error)",
  info: "var(--info)"
};
function StatusPill({
  label,
  value,
  valueMinCh,
  tone = "neutral",
  dot = true,
  icon,
  help,
  flat = false,
  asChild = false,
  className,
  children,
  ...rest
}) {
  const color = toneColor[tone];
  const rootClass = cn(
    "inline-flex items-center gap-1.5 whitespace-nowrap leading-none",
    flat ? "text-xs" : "rounded-full border border-border bg-(--bg-elevated) px-2.5 py-1 text-[11px] yunui-fine-print",
    className
  );
  const content = /* @__PURE__ */ jsxs(Fragment, { children: [
    icon != null ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "inline-flex shrink-0 items-center [&>svg]:size-[11px]", style: { color }, children: icon }) : dot ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "size-1.5 shrink-0 rounded-full", style: { backgroundColor: color } }) : null,
    /* @__PURE__ */ jsx("span", { style: { color: tone === "neutral" ? "var(--text-secondary)" : color }, children: label }),
    value != null && /* @__PURE__ */ jsx(
      "span",
      {
        className: cn(flat ? "tabular-nums" : "font-mono font-medium tabular-nums", valueMinCh != null && "inline-block text-left"),
        style: { color: tone === "neutral" ? flat ? "var(--text-secondary)" : "var(--text-primary)" : color, minWidth: valueMinCh != null ? `${valueMinCh}ch` : void 0 },
        children: value
      }
    ),
    help != null && /* @__PURE__ */ jsx("span", { className: "sr-only", children: help })
  ] });
  const child = asChild && isValidElement(children) ? children : null;
  const pill = child ? cloneElement(child, {
    ...rest,
    "data-tone": tone,
    "data-flat": flat ? "" : void 0,
    className: cn(rootClass, child.props.className),
    children: content
  }) : /* @__PURE__ */ jsx("li", { ...rest, "data-tone": tone, "data-flat": flat ? "" : void 0, className: rootClass, children: content });
  if (help == null) return pill;
  return /* @__PURE__ */ jsxs(Tooltip, { children: [
    /* @__PURE__ */ jsx(TooltipTrigger, { asChild: true, children: pill }),
    /* @__PURE__ */ jsx(TooltipContent, { className: "max-w-xs whitespace-normal", children: help })
  ] });
}
function StatusPillBar({ ariaLabel, live = false, children, className }) {
  const items = Array.isArray(children) ? children.flat(Infinity).filter(Boolean) : children;
  if (items == null || items === false || Array.isArray(items) && items.length === 0) return null;
  return /* @__PURE__ */ jsx(TooltipProvider, { delayDuration: 300, children: /* @__PURE__ */ jsx(
    "ul",
    {
      "aria-label": ariaLabel,
      role: live ? "status" : void 0,
      className: cn("m-0 flex list-none flex-wrap items-center gap-2 px-6 pb-3 pt-1", className),
      children
    }
  ) });
}

export { StatusPill, StatusPillBar };
//# sourceMappingURL=chunk-AFIWWDKR.js.map
//# sourceMappingURL=chunk-AFIWWDKR.js.map