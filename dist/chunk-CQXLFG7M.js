"use client";
import { useKeptRef } from './chunk-CHNFP23O.js';
import { mirrorKey } from './chunk-7NZQUPSB.js';
import { useFieldControl } from './chunk-L7S3OPDA.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useDirection } from '@radix-ui/react-direction';
import { Slot } from '@radix-ui/react-slot';
import * as React from 'react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var GroupContext = /* @__PURE__ */ React.createContext(null);
var ARROWS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
var enabled = (group) => Array.from(group.querySelectorAll('[role="radio"]:not(:disabled)')).filter((item) => item.closest('[role="radiogroup"]') === group);
var RadioGroup = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(function RadioGroup2({ className, name, form, defaultValue, value: valueProp, required = false, disabled = false, orientation, dir, loop = true, onValueChange, asChild, style, onFocus, onBlur, onMouseDown, ...props }, forwarded) {
  const direction = useDirection(dir);
  const control = useFieldControl({ id: props.id, "aria-describedby": props["aria-describedby"] });
  const field = control.field;
  const [own, setOwn] = React.useState(defaultValue ?? null);
  const value = valueProp ?? own;
  const latest = React.useRef(value);
  latest.current = value;
  const check = (next) => {
    if (next === latest.current) return;
    if (valueProp === void 0) {
      latest.current = next;
      setOwn(next);
    }
    onValueChange?.(next);
  };
  const [stop, setStop] = React.useState(null);
  const [leaving, setLeaving] = React.useState(false);
  const byMouse = React.useRef(false);
  const root = React.useRef(null);
  const [inForm, setInForm] = React.useState(false);
  const initial = React.useRef(value);
  const reset = React.useRef(() => {
  });
  reset.current = () => {
    if (initial.current !== null) check(initial.current);
    else if (valueProp === void 0) setOwn(null);
  };
  React.useEffect(() => {
    const node = root.current;
    const owner = form ? node?.ownerDocument.getElementById(form) : node?.closest("form");
    if (!(owner instanceof HTMLFormElement)) return;
    setInForm(true);
    const listener = () => reset.current();
    owner.addEventListener("reset", listener);
    return () => owner.removeEventListener("reset", listener);
  }, [form]);
  const Comp = asChild ? Slot : "div";
  return /* @__PURE__ */ jsx(GroupContext.Provider, { value: { value, check, disabled, required, name, form, orientation, direction, loop, inForm, stop, setStop, leave: () => setLeaving(true) }, children: /* @__PURE__ */ jsx(
    Comp,
    {
      role: "radiogroup",
      "aria-required": required,
      "aria-orientation": orientation,
      "data-disabled": disabled ? "" : void 0,
      dir: direction,
      ...field ? { "aria-labelledby": field.labelId, "aria-invalid": field.invalid || void 0, "aria-required": field.required || required } : {},
      ...props,
      ...field ? { id: control.id, "aria-describedby": control.describedBy } : {},
      className: cn("grid gap-2", className),
      tabIndex: leaving ? -1 : 0,
      style: { outline: "none", ...style },
      ref: useKeptRef(root, forwarded),
      onMouseDown: (event) => {
        onMouseDown?.(event);
        byMouse.current = true;
        const done = () => {
          byMouse.current = false;
        };
        event.currentTarget.ownerDocument.addEventListener("mouseup", done, { once: true });
      },
      onFocus: (event) => {
        onFocus?.(event);
        if (event.target !== event.currentTarget || byMouse.current || leaving || event.defaultPrevented) return;
        const items = enabled(event.currentTarget);
        const to = items.find((item) => item.getAttribute("aria-checked") === "true") ?? items.find((item) => item.value === stop) ?? items[0];
        to?.focus();
      },
      onBlur: (event) => {
        onBlur?.(event);
        setLeaving(false);
      }
    }
  ) });
}); yunuiPart.displayName = "RadioGroup"; return yunuiPart; })();

var RadioGroupItem = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(function RadioGroupItem2({ className, value, disabled: off, asChild, children, onClick, onKeyDown, onFocus, onMouseDown, ...props }, ref) {
  const group = React.useContext(GroupContext);
  if (!group) throw new Error("`RadioGroupItem` must be used within `RadioGroup`");
  const checked = group.value === value;
  const disabled = group.disabled || off;
  const state = checked ? "checked" : "unchecked";
  const stop = group.stop ?? group.value;
  const form = React.useRef({ input: null, stopped: false });
  const Comp = asChild ? Slot : "button";
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      Comp,
      {
        type: "button",
        role: "radio",
        "aria-checked": checked,
        "data-state": state,
        "data-disabled": disabled ? "" : void 0,
        disabled,
        value,
        "data-orientation": group.orientation,
        ...props,
        tabIndex: stop === value ? 0 : -1,
        ref,
        className: cn(
          // 18px to the eye, 24px to the pointer, more to a finger.
          "relative size-[18px] shrink-0 rounded-full border-2 flex items-center justify-center",
          "after:absolute after:-inset-[5px] after:content-[''] [@media(pointer:coarse)]:after:-inset-3",
          "border-edge bg-transparent",
          "transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)",
          "enabled:hover:not-aria-invalid:border-primary",
          "enabled:hover:not-focus-visible:not-aria-invalid:shadow-[0_0_0_4px_var(--color-hover)]",
          "data-[state=checked]:border-primary",
          "focus-ring",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className
        ),
        onClick: (event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          const input = form.current.input;
          if (!checked) group.check(value);
          if (input) {
            form.current.stopped = event.isPropagationStopped();
            if (!form.current.stopped) event.stopPropagation();
          }
        },
        onMouseDown: (event) => {
          onMouseDown?.(event);
          if (disabled) event.preventDefault();
          else group.setStop(value);
        },
        onFocus: (event) => {
          onFocus?.(event);
          group.setStop(value);
        },
        onKeyDown: (event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented) return;
          if (event.key === "Enter") return event.preventDefault();
          if (event.key === "Tab" && event.shiftKey) return group.leave();
          if (event.target !== event.currentTarget || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
          let { key } = event;
          key = mirrorKey(key, group.direction);
          if (group.orientation === "vertical" && (key === "ArrowLeft" || key === "ArrowRight")) return;
          if (group.orientation === "horizontal" && (key === "ArrowUp" || key === "ArrowDown")) return;
          const back = key === "ArrowLeft" || key === "ArrowUp";
          const on = key === "ArrowRight" || key === "ArrowDown";
          const first = key === "Home" || key === "PageUp";
          const last = key === "End" || key === "PageDown";
          if (!back && !on && !first && !last) return;
          event.preventDefault();
          const owner = event.currentTarget.closest('[role="radiogroup"]');
          if (!owner) return;
          const items = enabled(owner);
          const at = items.indexOf(event.currentTarget);
          let to = first ? 0 : last ? items.length - 1 : at + (on ? 1 : -1);
          if (group.loop) to = (to + items.length) % items.length;
          const next = items[to];
          next?.focus();
          if (next && ARROWS.includes(event.key)) next.click();
        },
        children: asChild ? children : checked && /* @__PURE__ */ jsx("span", { "data-state": state, "data-disabled": disabled ? "" : void 0, className: "flex items-center justify-center", children: /* @__PURE__ */ jsx("span", { className: "size-2.5 rounded-full bg-primary" }) })
      }
    ),
    group.inForm && /* @__PURE__ */ jsx(FormRadio, { radio: form, checked, value, name: group.name, form: group.form, required: group.required, disabled })
  ] });
}); yunuiPart.displayName = "RadioGroupItem"; return yunuiPart; })();

function FormRadio({ radio, checked, ...props }) {
  const input = React.useRef(null);
  const was = React.useRef(checked);
  const initial = React.useRef(checked);
  const quiet = React.useRef(false);
  React.useEffect(() => {
    radio.current.input = input.current;
    return () => {
      radio.current.input = null;
    };
  }, [radio]);
  React.useEffect(() => {
    const node = input.current;
    if (!node || was.current === checked) return;
    was.current = checked;
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "checked").set.call(node, checked);
    quiet.current = !checked;
    node.dispatchEvent(new Event("click", { bubbles: checked && !radio.current.stopped }));
    quiet.current = false;
  }, [checked, radio]);
  return /* @__PURE__ */ jsx(
    "input",
    {
      ref: input,
      type: "radio",
      "aria-hidden": true,
      tabIndex: -1,
      defaultChecked: initial.current,
      ...props,
      onClick: (event) => {
        if (quiet.current) event.stopPropagation();
      },
      style: { position: "absolute", pointerEvents: "none", opacity: 0, margin: 0, width: 18, height: 18, transform: "translateX(-100%)" }
    }
  );
}

export { RadioGroup, RadioGroupItem };
//# sourceMappingURL=chunk-CQXLFG7M.js.map
//# sourceMappingURL=chunk-CQXLFG7M.js.map