"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { X } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function Tag({ className, children, onRemove, removeLabel, ...props }) {
  return /* @__PURE__ */ jsxs(
    "span",
    {
      className: cn(
        "inline-flex items-center gap-1 rounded-md bg-hover px-2 py-0.5 text-xs font-medium text-soft",
        className
      ),
      ...props,
      children: [
        children,
        onRemove && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: onRemove,
            "aria-label": removeLabel ?? "Remove",
            className: "-mr-0.5 rounded-sm p-0.5 text-muted-foreground hover:bg-selected hover:text-foreground focus-ring",
            children: /* @__PURE__ */ jsx(X, { className: "h-3 w-3" })
          }
        )
      ]
    }
  );
}

export { Tag };
//# sourceMappingURL=chunk-DNTNDWIZ.js.map
//# sourceMappingURL=chunk-DNTNDWIZ.js.map