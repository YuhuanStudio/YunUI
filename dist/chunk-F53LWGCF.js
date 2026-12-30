"use client";
import { RestContext, restingButton, StandIn, NativeSelect } from './chunk-BCS2STJO.js';
import { PageShield } from './chunk-LGXVZSVS.js';
import { useKeptRef, useOpenState } from './chunk-KIVJMQSJ.js';
import { useFieldControl } from './chunk-L7S3OPDA.js';
import { fieldClass, panelClass, rowHeadingClass } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import * as React from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { useDirection } from '@radix-ui/react-direction';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

function Select(props) {
  const [resting] = React.useState(() => readable(props.children));
  return resting ? /* @__PURE__ */ jsx(RestingSelect, { ...props }) : /* @__PURE__ */ jsx(EagerSelect, { ...props });
}
var partOf = (node) => node.type.yunuiSelect;
function partsOf(children) {
  let trigger;
  let content;
  const only = (node) => {
    if (node === null || node === void 0 || typeof node === "boolean") return true;
    if (Array.isArray(node)) return node.every(only);
    if (!React.isValidElement(node)) return false;
    if (node.type === React.Fragment) return only(node.props.children);
    if (partOf(node) === "trigger" && !trigger) trigger = node;
    else if (partOf(node) === "content" && !content) content = node;
    else return false;
    return true;
  };
  return only(children) && trigger && content ? { trigger, content } : null;
}
function collect(node, into) {
  if (node === null || node === void 0 || typeof node === "boolean") return true;
  if (Array.isArray(node)) return node.every((child) => collect(child, into));
  if (!React.isValidElement(node)) return false;
  const part = partOf(node);
  if (part === "item") {
    into.push(node.props);
    return true;
  }
  if (part === "words") return true;
  return (node.type === SelectPrimitive.Group || node.type === React.Fragment) && collect(node.props.children, into);
}
var slotted = (node) => Array.isArray(node) ? node.some(slotted) : React.isValidElement(node) && (!!node.props.asChild || slotted(node.props.children));
function readable(children) {
  const parts = partsOf(children);
  if (!parts || slotted(parts.trigger.props.children)) return false;
  const { position = "popper", forceMount, children: list } = parts.content.props;
  return position === "popper" && !forceMount && collect(list, []);
}
function RestingSelect({ children, value: valueProp, defaultValue, onValueChange, open: openProp, defaultOpen, onOpenChange, ...props }) {
  React.useId();
  const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
  const [own, setOwn] = React.useState(defaultValue);
  const value = valueProp ?? own;
  const [woken, setWoken] = React.useState(false);
  const built = woken || open;
  if (built && !woken) setWoken(true);
  const element = React.useRef(null);
  const handlers = React.useRef(null);
  const [extra, setExtra] = React.useState({});
  const wake = React.useCallback(() => setWoken(true), []);
  const tell = React.useCallback((next) => setExtra((now) => Object.keys({ ...now, ...next }).every((key) => now[key] === next[key]) ? now : next), []);
  const dir = useDirection(props.dir);
  const latest = React.useRef({ value, valueProp, onValueChange });
  latest.current = { value, valueProp, onValueChange };
  const untold = React.useRef(null);
  const set = React.useCallback((next) => {
    const now = latest.current;
    if (next === now.value || next === "" && now.value === void 0) return;
    now.value = next;
    if (now.valueProp !== void 0) return now.onValueChange?.(next);
    untold.current = { value: next };
    setOwn(next);
  }, []);
  React.useEffect(() => {
    const next = untold.current;
    if (!next) return;
    untold.current = null;
    latest.current.onValueChange?.(next.value);
  }, [own]);
  const first = React.useRef(value);
  const resetting = React.useRef(false);
  React.useEffect(() => {
    const node = element.current;
    const form = props.form ? node?.ownerDocument.getElementById(props.form) : node?.closest("form");
    if (!form) return;
    const reset = () => {
      resetting.current = false;
      set(first.current);
      resetting.current = true;
      setTimeout(() => resetting.current = false, 0);
    };
    form.addEventListener("reset", reset, true);
    return () => form.removeEventListener("reset", reset, true);
  }, [props.form, set]);
  const fromRadix = React.useCallback((next) => {
    if (!resetting.current) set(next);
  }, [set]);
  const options = [];
  const parts = partsOf(children);
  if (parts) collect(parts.content.props.children, options);
  const chosen = options.find((option) => option.value === value);
  const label = React.useRef(null);
  label.current = chosen ? chosen.children : options.length ? null : label.current;
  const rest = {
    value,
    label: label.current,
    open,
    disabled: props.disabled,
    required: props.required,
    dir,
    built,
    wake,
    element,
    handlers,
    extra,
    tell,
    root: { ...props, dir, value: value ?? "", onValueChange: fromRadix, open, onOpenChange: setOpen }
  };
  return /* @__PURE__ */ jsx(RestContext.Provider, { value: rest, children: /* @__PURE__ */ jsxs(OpenContext.Provider, { value: open, children: [
    children,
    !built && /* @__PURE__ */ jsx(NativeSelect, { options, value, set, element, name: props.name, form: props.form, required: props.required, disabled: props.disabled, autoComplete: props.autoComplete })
  ] }) });
}
function EagerSelect({ value, defaultValue, onValueChange, open: openProp, defaultOpen, onOpenChange, ...props }) {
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
var SelectValue = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef((props, ref) => {
  const rest = React.useContext(RestContext);
  if (!rest) return /* @__PURE__ */ jsx(SelectPrimitive.Value, { ref, ...props });
  const { children, placeholder = "", className: _class, style: _style, asChild: _slot, ...others } = props;
  const empty = rest.value === void 0 || rest.value === "";
  return /* @__PURE__ */ jsx("span", { ...others, ref, style: { pointerEvents: "none" }, children: /* @__PURE__ */ jsx(React.Fragment, { children: empty ? placeholder : children ?? rest.label }, empty ? "placeholder" : "value") });
}); yunuiPart.displayName = SelectPrimitive.Value.displayName; return yunuiPart; })();

var SelectGroup = SelectPrimitive.Group;
var SelectTrigger = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ Object.assign(/* @__PURE__ */ React.forwardRef(({ className, children, size = "md", onFocus, onBlur, id, "aria-describedby": describedBy, ...props }, ref) => {
  const control = useFieldControl({ id, "aria-describedby": describedBy });
  const inField = control.field;
  const reach = React.useContext(ReachContext);
  const rest = React.useContext(RestContext);
  const own = React.useRef(null);
  const node = rest?.element ?? own;
  useIsomorphicLayoutEffect(() => {
    if (node.current?.closest("form")) reach?.(true);
  }, [reach]);
  const shared = {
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
    children: /* @__PURE__ */ jsxs(Fragment, { children: [
      children,
      /* @__PURE__ */ jsx(ChevronDown, { "aria-hidden": true, className: "size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--dur-base) ease-(--ease-standard) group-data-[state=open]/select:rotate-180 motion-reduce:transition-none" })
    ] })
  };
  return rest ? restingButton(rest, shared) : /* @__PURE__ */ jsx(SelectPrimitive.Trigger, { ...shared });
}), { yunuiSelect: "trigger" }); yunuiPart.displayName = SelectPrimitive.Trigger.displayName; return yunuiPart; })();

var SelectContent = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ Object.assign(/* @__PURE__ */ React.forwardRef(({ className, children, position = "popper", ...props }, ref) => {
  const open = React.useContext(OpenContext);
  const rest = React.useContext(RestContext);
  const shut = React.useContext(ShutContext);
  const chosen = shut ? onlyChosen(children, shut.value) : UNKNOWN;
  const shown = chosen === UNKNOWN ? children : chosen;
  if (rest && !rest.built) return null;
  const panel = /* @__PURE__ */ jsxs(Fragment, { children: [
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
  if (!rest) return panel;
  return /* @__PURE__ */ jsxs(SelectPrimitive.Root, { ...rest.root, children: [
    /* @__PURE__ */ jsx(SelectPrimitive.Trigger, { asChild: true, children: /* @__PURE__ */ jsx(StandIn, { rest }) }),
    /* @__PURE__ */ jsx(RestContext.Provider, { value: null, children: panel })
  ] });
}), { yunuiSelect: "content" }); yunuiPart.displayName = SelectPrimitive.Content.displayName; return yunuiPart; })();

var SelectItem = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ Object.assign(/* @__PURE__ */ React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsx(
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
)), { yunuiSelect: "item" }); yunuiPart.displayName = SelectPrimitive.Item.displayName; return yunuiPart; })();

var SelectLabel = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ Object.assign(/* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.Label,
  {
    ref,
    className: cn(rowHeadingClass, className),
    ...props
  }
)), { yunuiSelect: "words" }); yunuiPart.displayName = SelectPrimitive.Label.displayName; return yunuiPart; })();

var SelectSeparator = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ Object.assign(/* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.Separator,
  {
    ref,
    className: cn("row-rule", className),
    ...props
  }
)), { yunuiSelect: "words" }); yunuiPart.displayName = SelectPrimitive.Separator.displayName; return yunuiPart; })();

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
//# sourceMappingURL=chunk-F53LWGCF.js.map
//# sourceMappingURL=chunk-F53LWGCF.js.map