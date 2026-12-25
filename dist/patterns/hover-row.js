"use client";
import { jsx } from 'react/jsx-runtime';
import { cn } from '../lib/cn.js';

const BASE = "block w-full rounded-md px-1.5 py-1 text-left transition-colors duration-(--dur-fast) ease-out motion-reduce:transition-none hover:bg-accent-subtle";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-(--border-strong) focus-visible:ring-offset-0";
function HoverRow(props) {
  if (typeof props.onClick === "function") {
    const { className: className2, type = "button", ...rest2 } = props;
    return /* @__PURE__ */ jsx("button", { type, "data-yunui": "hover-row", className: cn(BASE, FOCUS, "cursor-pointer", className2), ...rest2 });
  }
  const { className, ...rest } = props;
  return /* @__PURE__ */ jsx("div", { "data-yunui": "hover-row", className: cn(BASE, className), ...rest });
}

export { HoverRow };
//# sourceMappingURL=hover-row.js.map
//# sourceMappingURL=hover-row.js.map