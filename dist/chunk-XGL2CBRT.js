"use client";
import { ElementProxy } from './chunk-CHNFP23O.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import * as React from 'react';
import { flushSync } from 'react-dom';
import { jsxs, jsx } from 'react/jsx-runtime';

var RestContext = /* @__PURE__ */ React.createContext(null);
function textOf(node) {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return React.isValidElement(node) ? textOf(node.props.children) : "";
}
var HIDDEN = { position: "absolute", border: 0, width: 1, height: 1, padding: 0, margin: -1, overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", wordWrap: "normal" };
function NativeSelect({ options, value, set, element, ...props }) {
  const [wanted, setWanted] = React.useState(true);
  const form = props.form;
  useIsomorphicLayoutEffect(() => setWanted(!!form || !!element.current?.closest("form")), [form, element]);
  const select = React.useRef(null);
  const before = React.useRef(value);
  React.useEffect(() => {
    const node = select.current;
    if (before.current === value) return;
    before.current = value;
    if (!node) return;
    node.value = value ?? "";
    node.dispatchEvent(new Event("change", { bubbles: true }));
  }, [value]);
  if (!wanted) return null;
  const empty = value === void 0 || value === "";
  return /* @__PURE__ */ jsxs("select", { ref: select, "aria-hidden": "true", tabIndex: -1, style: HIDDEN, ...props, defaultValue: value ?? "", onChange: (event) => set(event.target.value), children: [
    empty && /* @__PURE__ */ jsx("option", { value: "" }),
    options.map((option) => /* @__PURE__ */ jsx("option", { value: option.value, disabled: option.disabled, children: textOf(option.children) }, option.value))
  ] });
}
function restingButton(rest, { ref, disabled, onClick, onPointerDown, onKeyDown, onFocus, children, ...props }) {
  const off = rest.disabled || disabled;
  const hand = (name, theirs) => (event) => {
    theirs?.(event);
    if (event.defaultPrevented || off) return;
    if (!rest.handlers.current) flushSync(rest.wake);
    rest.handlers.current?.[name]?.(event);
  };
  return (
    // design-ok: a select's trigger; its field class, with the focus ring, comes with the props
    /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        role: "combobox",
        "aria-expanded": rest.open,
        "aria-required": rest.required,
        "aria-autocomplete": "none",
        dir: rest.dir,
        "data-state": rest.open ? "open" : "closed",
        disabled: off,
        "data-disabled": off ? "" : void 0,
        "data-placeholder": rest.value === void 0 || rest.value === "" ? "" : void 0,
        ...rest.extra,
        ...props,
        ref,
        onClick: hand("onClick", onClick),
        onPointerDown: hand("onPointerDown", onPointerDown),
        onKeyDown: hand("onKeyDown", onKeyDown),
        onFocus: (event) => {
          onFocus?.(event);
          rest.wake();
        },
        children
      }
    )
  );
}
function StandIn({ rest, ref, ...radix }) {
  useIsomorphicLayoutEffect(() => {
    rest.handlers.current = radix;
    const extra = {};
    for (const name in radix) if (name === "aria-controls" || name.startsWith("data-radix")) extra[name] = radix[name];
    rest.tell(extra);
  });
  React.useEffect(() => () => {
    rest.handlers.current = null;
  }, [rest.handlers]);
  return /* @__PURE__ */ jsx(ElementProxy, { element: rest.element, ref });
}

export { NativeSelect, RestContext, StandIn, restingButton };
//# sourceMappingURL=chunk-XGL2CBRT.js.map
//# sourceMappingURL=chunk-XGL2CBRT.js.map