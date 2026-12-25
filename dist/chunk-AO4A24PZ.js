"use client";
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsx } from 'react/jsx-runtime';

var ListItem = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(
  ({ className, asChild, children, ...props }, ref) => {
    const classes = cn("dropdown-item w-full justify-start text-left hover:bg-hover", className);
    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children, {
        className: cn(classes, children.props.className)
      });
    }
    return /* @__PURE__ */ jsx("button", { ref, type: "button", className: classes, ...props, children });
  }
); c.displayName = "ListItem"; return c; })();


export { ListItem };
//# sourceMappingURL=chunk-AO4A24PZ.js.map
//# sourceMappingURL=chunk-AO4A24PZ.js.map