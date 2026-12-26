"use client";
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsx } from 'react/jsx-runtime';

var ListItem = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ className, asChild, selected, children, ...rest }, ref) => {
    const props = selected ? { "aria-current": true, ...rest } : rest;
    const classes = cn("dropdown-item min-h-8 w-full justify-start text-left disabled:pointer-events-none disabled:opacity-50 focus-ring-inset", selected && "active", className);
    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children, {
        ...props,
        ...ref ? { ref } : {},
        className: cn(classes, children.props.className)
      });
    }
    return /* @__PURE__ */ jsx("button", { ref, type: "button", className: classes, ...props, children: typeof children === "string" ? /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", title: children, children }) : children });
  }
); yunuiPart.displayName = "ListItem"; return yunuiPart; })();


export { ListItem };
//# sourceMappingURL=chunk-NITREMKI.js.map
//# sourceMappingURL=chunk-NITREMKI.js.map