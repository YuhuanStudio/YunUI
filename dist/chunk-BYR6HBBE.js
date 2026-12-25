"use client";
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import { jsx } from 'react/jsx-runtime';

var ListItem = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(
  ({ className, asChild, children, ...props }, ref) => {
    const classes = cn("dropdown-item w-full justify-start text-left hover:bg-muted", className);
    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children, {
        className: cn(classes, children.props.className)
      });
    }
    return /* @__PURE__ */ jsx("button", { ref, type: "button", className: classes, ...props, children });
  }
); c.displayName = "ListItem"; return c; })();


export { ListItem };
//# sourceMappingURL=chunk-BYR6HBBE.js.map
//# sourceMappingURL=chunk-BYR6HBBE.js.map