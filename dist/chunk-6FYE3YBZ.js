"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { jsx } from 'react/jsx-runtime';

var BASE = "block w-full rounded-md px-1.5 py-1 text-left transition-colors duration-(--dur-fast) ease-out motion-reduce:transition-none hover:bg-accent-subtle";
var FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-(--border-strong) focus-visible:ring-offset-0";
function HoverRow(props) {
  if (typeof props.onClick === "function") {
    const { className: className2, type = "button", ...rest2 } = props;
    return /* @__PURE__ */ jsx("button", { type, "data-yunui": "hover-row", className: cn(BASE, FOCUS, "cursor-pointer", className2), ...rest2 });
  }
  const { className, ...rest } = props;
  return /* @__PURE__ */ jsx("div", { "data-yunui": "hover-row", className: cn(BASE, className), ...rest });
}

export { HoverRow };
//# sourceMappingURL=chunk-6FYE3YBZ.js.map
//# sourceMappingURL=chunk-6FYE3YBZ.js.map