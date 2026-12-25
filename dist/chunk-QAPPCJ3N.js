"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { jsx } from 'react/jsx-runtime';

function Separator({
  className,
  orientation = "horizontal",
  decorative = false,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: decorative ? "none" : "separator",
      "aria-orientation": !decorative && orientation === "vertical" ? "vertical" : void 0,
      className: cn(
        "shrink-0 bg-border",
        orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
        className
      ),
      ...props
    }
  );
}

export { Separator };
//# sourceMappingURL=chunk-QAPPCJ3N.js.map
//# sourceMappingURL=chunk-QAPPCJ3N.js.map