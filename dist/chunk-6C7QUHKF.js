"use client";
import { PageShield } from './chunk-24N2QTQZ.js';
import { useKeptRef, useOpenState } from './chunk-N63PSDEE.js';
import { useFieldControl } from './chunk-SDCOK5RI.js';
import { fieldClass, panelClass, rowHeadingClass } from './chunk-7Q3SMPFW.js';
import { useIsomorphicLayoutEffect } from './chunk-BOTAN3QO.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

function Select({ value, defaultValue, onValueChange, open: openProp, defaultOpen, onOpenChange, ...props }) {
  const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
  const [own, setOwn] = React.useState(defaultValue);
  const [reached, setReached] = React.useState(false);
  const chosen = value ?? own;
  const all = open || reached || props.name !== void 0 || props.form !== void 0;
  return /* @__PURE__ */ jsx(ReachContext.Provider, { value: setReached, children: /* @__PURE__ */ jsx(OpenContext.Provider, { value: open, children: /* @__PURE__ */ jsx(ShutContext.Provider, { value: all ? null : { value: chosen }, children: /* @__PURE__ */ jsx(
    SelectPrimitive.Root,
    {
      ...props,
      value,
      defaultValue,
      open,
      onOpenChange: setOpen,
      onValueChange: (next) => {
        setOwn(next);
        onValueChange?.(next);
      }
    }
  ) }) }) });
}
var ReachContext = /* @__PURE__ */ React.createContext(null);
var OpenContext = /* @__PURE__ */ React.createContext(false);
var ShutContext = /* @__PURE__ */ React.createContext(null);
var UNKNOWN = /* @__PURE__ */ Symbol("unknown");
function onlyChosen(node, value) {
  if (Array.isArray(node)) {
    const kept = [];
    for (const child of node) {
      const next = onlyChosen(child, value);
      if (next === UNKNOWN) return UNKNOWN;
      kept.push(next);
    }
    return kept;
  }
  if (!React.isValidElement(node)) return node;
  if (node.type === SelectItem) return node.props.value === value ? node : null;
  if (node.type === SelectLabel || node.type === SelectSeparator) return node;
  if (node.type !== SelectGroup && node.type !== React.Fragment) return UNKNOWN;
  const inside = onlyChosen(node.props.children, value);
  return inside === UNKNOWN ? UNKNOWN : React.cloneElement(node, void 0, inside);
}
var SelectValue = SelectPrimitive.Value;
var SelectGroup = SelectPrimitive.Group;
var SelectTrigger = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, children, size = "md", onFocus, onBlur, id, "aria-describedby": describedBy, ...props }, ref) => {
  const control = useFieldControl({ id, "aria-describedby": describedBy });
  const inField = control.field;
  const reach = React.useContext(ReachContext);
  const node = React.useRef(null);
  useIsomorphicLayoutEffect(() => {
    if (node.current?.closest("form")) reach?.(true);
  }, [reach]);
  return /* @__PURE__ */ jsxs(
    SelectPrimitive.Trigger,
    {
      ref: useKeptRef(node, ref),
      id: inField ? control.id : id,
      "aria-describedby": control.describedBy,
      ...inField ? { "aria-labelledby": `${inField.labelId} ${control.id}`, "aria-invalid": inField.invalid || void 0, "aria-required": inField.required || void 0 } : {},
      onFocus: (event) => {
        onFocus?.(event);
        reach?.(true);
      },
      onBlur: (event) => {
        onBlur?.(event);
        if (!event.currentTarget.closest("form")) reach?.(false);
      },
      className: cn(
        // one line: a long value is cut with an ellipsis, never wrapped into a taller box; the chevron keeps its size
        fieldClass({ size }),
        "group/select flex items-center justify-between gap-2 whitespace-nowrap text-left [&>span]:min-w-0 [&>span]:truncate",
        className
      ),
      ...props,
      children: [
        children,
        /* @__PURE__ */ jsx(SelectPrimitive.Icon, { asChild: true, children: /* @__PURE__ */ jsx(ChevronDown, { "aria-hidden": true, className: "size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--dur-base) ease-(--ease-standard) group-data-[state=open]/select:rotate-180 motion-reduce:transition-none" }) })
      ]
    }
  );
}); yunuiPart.displayName = SelectPrimitive.Trigger.displayName; return yunuiPart; })();

var SelectContent = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, children, position = "popper", ...props }, ref) => {
  const open = React.useContext(OpenContext);
  const shut = React.useContext(ShutContext);
  const chosen = shut ? onlyChosen(children, shut.value) : UNKNOWN;
  const shown = chosen === UNKNOWN ? children : chosen;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    open && /* @__PURE__ */ jsx(PageShield, {}),
    /* @__PURE__ */ jsx(SelectPrimitive.Portal, { children: /* @__PURE__ */ jsx(
      SelectPrimitive.Content,
      {
        ref,
        position,
        className: cn(
          panelClass,
          "relative min-w-32 motion-pop",
          position === "popper" && "data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1",
          className
        ),
        ...props,
        children: /* @__PURE__ */ jsx(
          SelectPrimitive.Viewport,
          {
            className: cn(
              "p-1",
              position === "popper" && "h-(--radix-select-trigger-height) w-full min-w-(--radix-select-trigger-width)"
            ),
            children: shown
          }
        )
      }
    ) })
  ] });
}); yunuiPart.displayName = SelectPrimitive.Content.displayName; return yunuiPart; })();

var SelectItem = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.Item,
  {
    ref,
    className: cn(
      // Shares the LanguageSwitcher row look: the left accent bar (via
      // data-state=checked) marks the selection — no separate checkmark.
      "dropdown-item w-full cursor-pointer select-none outline-none data-disabled:pointer-events-none data-disabled:opacity-50",
      className
    ),
    ...props,
    children: /* @__PURE__ */ jsx(SelectPrimitive.ItemText, { children })
  }
)); yunuiPart.displayName = SelectPrimitive.Item.displayName; return yunuiPart; })();

var SelectLabel = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.Label,
  {
    ref,
    className: cn(rowHeadingClass, className),
    ...props
  }
)); yunuiPart.displayName = SelectPrimitive.Label.displayName; return yunuiPart; })();

var SelectSeparator = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.Separator,
  {
    ref,
    className: cn("h-2", className),
    ...props
  }
)); yunuiPart.displayName = SelectPrimitive.Separator.displayName; return yunuiPart; })();

var SelectScrollUpButton = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.ScrollUpButton,
  {
    ref,
    className: cn("flex cursor-default items-center justify-center py-1", className),
    ...props,
    children: /* @__PURE__ */ jsx(ChevronUp, { className: "h-4 w-4" })
  }
)); yunuiPart.displayName = SelectPrimitive.ScrollUpButton.displayName; return yunuiPart; })();

var SelectScrollDownButton = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.ScrollDownButton,
  {
    ref,
    className: cn("flex cursor-default items-center justify-center py-1", className),
    ...props,
    children: /* @__PURE__ */ jsx(ChevronDown, { className: "h-4 w-4" })
  }
)); yunuiPart.displayName = SelectPrimitive.ScrollDownButton.displayName; return yunuiPart; })();


export { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, SelectValue };
//# sourceMappingURL=chunk-6C7QUHKF.js.map
//# sourceMappingURL=chunk-6C7QUHKF.js.map