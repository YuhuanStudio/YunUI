"use client";
import { cn } from './chunk-QPQLRDFA.js';
import { forwardRef } from 'react';
import { AlertCircle, ChevronDown } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

var FIELD = {
  md: "h-9 rounded-full px-3.5 text-base md:text-sm",
  sm: "h-7 rounded-full px-3 text-xs"
};
var fieldSurface = "border border-border bg-card transition-[border-color,box-shadow] duration-(--dur-fast) ease-(--ease-standard)";
function fieldClass({ size = "md", invalid = false } = {}) {
  return cn(
    "w-full placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 field-focus",
    fieldSurface,
    FIELD[size],
    // `hover:` answers only to a pointer that can hover
    !invalid && "hover:not-disabled:not-focus:not-aria-invalid:border-edge",
    invalid && "border-(--error) focus:border-(--error)"
  );
}
function fieldBoxClass({ size = "md", invalid = false, disabled = false } = {}) {
  return cn("flex w-full items-center field-focus-within", fieldSurface, FIELD[size], "px-0", !invalid && !disabled && "hover:not-focus-within:border-edge", invalid && "border-(--error) focus-within:border-(--error)", disabled && "opacity-50");
}
function FieldError({ id, children }) {
  return /* @__PURE__ */ jsxs("p", { id, className: "m-0 mt-1.5 flex items-start gap-1 text-xs text-error", children: [
    /* @__PURE__ */ jsx(AlertCircle, { "aria-hidden": "true", className: "mt-0.5 size-3 shrink-0" }),
    children
  ] });
}
var panelClass = "z-50 overflow-hidden rounded-2xl border border-border bg-popover text-foreground shadow-raised";
var dialogClass = "rounded-2xl border border-border bg-popover text-foreground shadow-overlay";
var rowHeadingClass = "row-heading pb-1 pl-(--row-x) pr-(--row-x) pt-2 text-2xs font-semibold text-muted-foreground";
var ICON_ACTION = {
  sm: "size-6 rounded-full [&_svg]:size-3.5",
  md: "size-7 rounded-full [&_svg]:size-3.5",
  lg: "size-9 rounded-full [&_svg]:size-4"
};
var onDarkClass = "bg-white/10 text-white hover:bg-white/20 hover:text-white";
var TONE = {
  default: "text-muted-foreground hover:bg-hover hover:text-foreground",
  danger: "text-muted-foreground hover:bg-error-soft hover:text-error",
  onDark: onDarkClass
};
var iconActionClass = (size = "sm", tone = "default", className) => cn("inline-flex shrink-0 items-center justify-center transition-colors duration-(--dur-fast) disabled:pointer-events-none disabled:opacity-40 focus-ring-inset", ICON_ACTION[size], TONE[tone], className);
var IconAction = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ forwardRef(
  ({ label, size = "sm", tone = "default", className, children, ...props }, ref) => (
    // design-ok: the shared class carries the focus ring
    /* @__PURE__ */ jsx(
      "button",
      {
        ref,
        type: "button",
        "aria-label": label,
        title: label,
        className: iconActionClass(size, tone, className),
        ...props,
        children
      }
    )
  )
); yunuiPart.displayName = "IconAction"; return yunuiPart; })();

var TextAction = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ forwardRef(
  ({ size = "sm", tone = "default", className, children, ...props }, ref) => /* @__PURE__ */ jsx(
    "button",
    {
      ref,
      type: "button",
      className: cn("inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap font-medium transition-colors duration-(--dur-fast) disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-3 focus-ring-inset", size === "sm" ? "h-6 rounded-full px-2 text-2xs" : "h-7 rounded-full px-2.5 text-xs", TONE[tone], className),
      ...props,
      children
    }
  )
); yunuiPart.displayName = "TextAction"; return yunuiPart; })();

var disclosureClass = "group/disclosure flex min-h-7 w-full min-w-0 items-center gap-2 rounded-xl px-2 text-left text-ui transition-colors duration-(--dur-fast) hover:bg-hover disabled:pointer-events-none focus-ring-inset";
function Chevron({ open, className }) {
  return /* @__PURE__ */ jsx(ChevronDown, { "aria-hidden": true, className: cn("size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--dur-base) ease-(--ease-standard) motion-reduce:transition-none", open && "rotate-180", className) });
}
var searchRowClass = "flex h-8 shrink-0 items-center gap-2 rounded-full bg-muted pl-3 pr-1";
var searchFieldClass = "h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-ui";
var fieldTriggerClass = (size, variant, open) => cn(
  "flex w-full items-center gap-2 text-left transition-[background-color,border-color,box-shadow] duration-(--dur-fast) ease-(--ease-standard)",
  size === "sm" ? "h-7 rounded-full px-3 text-xs" : "h-9 rounded-full px-3.5 text-sm",
  variant === "field" ? "border border-border bg-card hover:border-edge" : "hover:bg-hover",
  open && (variant === "field" ? "border-edge" : "bg-hover")
);

export { Chevron, FieldError, IconAction, TextAction, dialogClass, disclosureClass, fieldBoxClass, fieldClass, fieldTriggerClass, iconActionClass, onDarkClass, panelClass, rowHeadingClass, searchFieldClass, searchRowClass };
//# sourceMappingURL=chunk-OKETOVS5.js.map
//# sourceMappingURL=chunk-OKETOVS5.js.map