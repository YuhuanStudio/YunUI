"use client";
import { HoverTip } from './chunk-SG4VBEJY.js';
import { cn } from './chunk-QPQLRDFA.js';
import { createContext, useContext, isValidElement, cloneElement } from 'react';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

var toneColor = {
  neutral: "var(--text-secondary)",
  success: "var(--success)",
  warning: "var(--warning)",
  danger: "var(--error)",
  info: "var(--info)"
};
var InRow = /* @__PURE__ */ createContext(false);
function StatusPill({
  label,
  value,
  valueMinCh,
  toneValue = false,
  surface = "plain",
  tone = "neutral",
  dot,
  icon,
  help,
  flat: flatProp,
  asChild = false,
  className,
  children,
  ...rest
}) {
  const color = toneColor[tone];
  const row = useContext(InRow) && flatProp === void 0 && surface !== "floating";
  const floating = surface === "floating";
  const flat = !floating && (flatProp ?? row);
  const dotted = dot ?? !(row && tone === "neutral");
  const rootClass = cn(
    "inline-flex items-center gap-1.5 whitespace-nowrap leading-none",
    flat ? "text-xs" : "rounded-full px-2.5 py-1 text-2xs yunui-fine-print",
    // the edge is drawn inside: the pill stays the size of its neighbours
    !flat && (floating ? "bg-card shadow-[inset_0_0_0_1px_var(--border-default)]" : "bg-muted"),
    row && "h-5",
    className
  );
  const content = /* @__PURE__ */ jsxs(Fragment, { children: [
    icon != null ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "inline-flex shrink-0 items-center [&>svg]:size-[11px]", style: { color }, children: icon }) : dotted ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "size-1.5 shrink-0 rounded-full", style: { backgroundColor: color } }) : null,
    /* @__PURE__ */ jsx("span", { className: row && value != null ? "text-muted-foreground" : "text-soft", children: label }),
    value != null && /* @__PURE__ */ jsx(
      "span",
      {
        className: cn(row ? "font-medium tabular-nums" : flat ? "tabular-nums" : "font-mono font-medium tabular-nums", valueMinCh != null && "inline-block text-left"),
        style: { color: toneValue && tone !== "neutral" ? color : flat && !row ? "var(--text-secondary)" : "var(--text-primary)", minWidth: valueMinCh != null ? `${valueMinCh}ch` : void 0 },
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
    // a pill drawn about 20px tall still needs a 24px target when it is a button
    className: cn(rootClass, "hit-area", row && "-mx-1.5 rounded-full px-1.5 hover:bg-hover", child.props.className),
    children: content
  }) : /* @__PURE__ */ jsx("li", { ...rest, "data-tone": tone, "data-flat": flat ? "" : void 0, className: rootClass, children: content });
  if (help == null) return pill;
  return /* @__PURE__ */ jsx(HoverTip, { content: help, describes: true, className: "max-w-xs whitespace-normal", children: pill });
}
function StatusPillBar({ ariaLabel, live = false, children, className }) {
  const items = Array.isArray(children) ? children.flat(Infinity).filter(Boolean) : children;
  if (items == null || items === false || Array.isArray(items) && items.length === 0) return null;
  const row = Array.isArray(items) && items.length > 1;
  return /* @__PURE__ */ jsx(InRow.Provider, { value: row, children: /* @__PURE__ */ jsx(
    "ul",
    {
      "aria-label": ariaLabel,
      role: live ? "status" : void 0,
      className: cn("m-0 flex list-none flex-wrap items-center px-6 pb-3 pt-1", row ? "gap-x-4 gap-y-1" : "gap-2", className),
      children
    }
  ) });
}

export { StatusPill, StatusPillBar };
//# sourceMappingURL=chunk-ZEMKC2D4.js.map
//# sourceMappingURL=chunk-ZEMKC2D4.js.map