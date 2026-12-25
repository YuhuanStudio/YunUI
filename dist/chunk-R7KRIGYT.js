"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsx } from 'react/jsx-runtime';

var BASE = "block min-h-8 w-full rounded-xl px-2 py-1.5 text-left text-ui transition-colors duration-(--dur-fast) ease-out motion-reduce:transition-none hover:bg-hover";
var FOCUS = "focus-ring-inset";
function HoverRow(props) {
  if (typeof props.onClick === "function") {
    const { className: className2, type = "button", ...rest2 } = props;
    return /* @__PURE__ */ jsx("button", { type, "data-yunui": "hover-row", className: cn(BASE, FOCUS, "cursor-pointer", className2), ...rest2 });
  }
  const { className, ...rest } = props;
  return /* @__PURE__ */ jsx("div", { "data-yunui": "hover-row", className: cn(BASE, className), ...rest });
}

export { HoverRow };
//# sourceMappingURL=chunk-R7KRIGYT.js.map
//# sourceMappingURL=chunk-R7KRIGYT.js.map