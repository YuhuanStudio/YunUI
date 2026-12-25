"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { X } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function Tag({ className, children, onRemove, removeLabel, ...props }) {
  return /* @__PURE__ */ jsxs(
    "span",
    {
      className: cn(
        "inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-foreground/80",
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
            className: "-mr-0.5 rounded-sm p-0.5 text-muted-foreground hover:bg-foreground/10 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            children: /* @__PURE__ */ jsx(X, { className: "h-3 w-3" })
          }
        )
      ]
    }
  );
}

export { Tag };
//# sourceMappingURL=chunk-BH3ZUD6H.js.map
//# sourceMappingURL=chunk-BH3ZUD6H.js.map