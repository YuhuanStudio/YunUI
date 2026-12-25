"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsx } from 'react/jsx-runtime';

var STEPS = { sm: 28, md: 36 };
var radius = (size) => size <= 14 ? "rounded-sm" : size <= 20 ? "rounded-md" : size <= 36 ? "rounded-lg" : size <= 48 ? "rounded-xl" : "rounded-2xl";
function IconTile({ children, size = 36, shape = "rounded", bordered = false, className, label, style, ...rest }) {
  const px = typeof size === "number" ? size : STEPS[size];
  return /* @__PURE__ */ jsx(
    "span",
    {
      "data-yunui": "icon-tile",
      role: label ? "img" : void 0,
      "aria-label": label,
      className: cn(
        "inline-flex shrink-0 items-center justify-center bg-tile text-muted-foreground",
        shape === "circle" ? "rounded-full" : radius(px),
        bordered && "border border-border",
        className
      ),
      ...rest,
      style: { width: px, height: px, ["--yunui-tile-icon"]: `${Math.round(px * 0.5)}px`, ...style },
      children: /* @__PURE__ */ jsx("span", { className: "flex items-center justify-center [&>svg]:size-(--yunui-tile-icon) [&>img]:size-(--yunui-tile-icon)", children })
    }
  );
}

export { IconTile };
//# sourceMappingURL=chunk-LLPIGRPP.js.map
//# sourceMappingURL=chunk-LLPIGRPP.js.map