"use client";
import { jsx } from 'react/jsx-runtime';
import * as React from 'react';
import { cn } from '../lib/cn.js';

const ListItem = React.forwardRef(
  ({ className, asChild, children, ...props }, ref) => {
    const classes = cn("dropdown-item w-full justify-start text-left hover:bg-muted", className);
    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children, {
        className: cn(classes, children.props.className)
      });
    }
    return /* @__PURE__ */ jsx("button", { ref, type: "button", className: classes, ...props, children });
  }
);
ListItem.displayName = "ListItem";

export { ListItem };
//# sourceMappingURL=list-item.js.map
//# sourceMappingURL=list-item.js.map