"use client";
import { jsx } from 'react/jsx-runtime';
import { cn } from '../lib/cn.js';

function NavStateIndicator({
  active,
  running,
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    "span",
    {
      "aria-hidden": "true",
      "data-active": active || void 0,
      "data-running": running || void 0,
      className: cn("nav-state-indicator", className),
      ...props
    }
  );
}

export { NavStateIndicator };
//# sourceMappingURL=nav-state-indicator.js.map
//# sourceMappingURL=nav-state-indicator.js.map