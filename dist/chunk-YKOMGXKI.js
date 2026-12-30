"use client";
import { cn } from './chunk-QPQLRDFA.js';
import { jsx } from 'react/jsx-runtime';

var EACH = "[&>[data-yunui=figure]]:row-span-3 [&>[data-yunui=figure]]:grid [&>[data-yunui=figure]]:grid-rows-subgrid [&>[data-yunui=figure]]:content-start [&>[data-yunui=figure]]:pb-4";
var RULED = "-ms-4 [&>[data-yunui=figure]]:relative [&>[data-yunui=figure]]:ps-4 [&>[data-yunui=figure]]:pe-4 [&>[data-yunui=figure]]:before:absolute [&>[data-yunui=figure]]:before:start-0 [&>[data-yunui=figure]]:before:top-0 [&>[data-yunui=figure]]:before:bottom-4 [&>[data-yunui=figure]]:before:w-px [&>[data-yunui=figure]]:before:bg-hairline";
function FigureGrid({ min = 144, max = 6, dividers = false, className, style, children, ...props }) {
  const gap = dividers ? "0px" : "1rem";
  const column = `max(min(${min}px, calc(50% - ${gap} / 2)), calc((100% - ${max - 1} * ${gap}) / ${max}))`;
  return /* @__PURE__ */ jsx("div", { ...props, "data-yunui": "figure-grid", className: cn("min-w-0 overflow-x-clip", className), style, children: /* @__PURE__ */ jsx(
    "div",
    {
      className: cn("-mb-4 grid", EACH, dividers ? RULED : "gap-x-4"),
      style: { gridTemplateColumns: `repeat(auto-fill, minmax(${column}, 1fr))` },
      children
    }
  ) });
}

export { FigureGrid };
//# sourceMappingURL=chunk-YKOMGXKI.js.map
//# sourceMappingURL=chunk-YKOMGXKI.js.map