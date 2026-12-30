"use client";
import { refuse, Reason } from './chunk-HQN7FHIR.js';
import { fromProps } from './chunk-SCMYOVII.js';
import { SpinnerGlyph } from './chunk-VPG4NJSG.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var variantMap = {
  default: "btn-primary",
  primary: "btn-primary",
  secondary: "btn-secondary",
  ghost: "btn-ghost",
  link: "btn-link hit-area",
  accent: "btn-accent",
  brand: "btn-brand",
  outline: "btn-outline",
  amber: "btn-amber",
  red: "btn-red",
  destructive: "btn-red",
  "destructive-solid": "btn-destructive-solid"
};
var sizes = {
  xs: "btn-xs",
  sm: "btn-sm",
  md: "",
  lg: "btn-lg",
  icon: "w-9 h-9 shrink-0 p-0",
  "icon-lg": "w-11 h-11 shrink-0 p-0"
};
var Button = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ className, variant = "default", size = "md", loading, disabled, disabledReason, asChild, children, ...props }, ref) => {
    fromProps.add(Button);
    const variantClass = variantMap[variant] || variantMap.default;
    const classes = cn("btn", variantClass, sizes[size], className);
    const id = React.useId();
    const off = !!disabledReason;
    const refusal = off && refuse(id, props);
    const why = off && /* @__PURE__ */ jsx(Reason, { id, reason: disabledReason });
    let button;
    if (asChild && React.isValidElement(children)) {
      button = React.cloneElement(children, {
        ...props,
        ...ref ? { ref } : {},
        ...disabled || loading ? { "aria-disabled": true } : {},
        ...refusal,
        className: cn(classes, children.props.className)
      });
    } else button = // design-ok: no `type`, so it submits the form it stands in, as a plain button does
    /* @__PURE__ */ jsxs(
      "button",
      {
        ref,
        disabled: !off && (disabled || loading),
        "aria-busy": loading || void 0,
        className: classes,
        ...props,
        ...refusal,
        children: [
          loading && /* @__PURE__ */ jsx(SpinnerGlyph, { className: size === "xs" ? "size-3" : size === "sm" ? "size-3.5" : "size-4" }),
          children
        ]
      }
    );
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      button,
      why
    ] });
  }
); yunuiPart.displayName = "Button"; return yunuiPart; })();


export { Button };
//# sourceMappingURL=chunk-S4D5EDBC.js.map
//# sourceMappingURL=chunk-S4D5EDBC.js.map