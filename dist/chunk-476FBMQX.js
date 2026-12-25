"use client";
import { Button } from './chunk-EYNCFHRI.js';
import { cn } from './chunk-HB7CGNBN.js';
import { jsx } from 'react/jsx-runtime';

function SuggestionList({ items, onPick, idBase, disabled, align = "start", className }) {
  return /* @__PURE__ */ jsx("div", { className: cn(align === "center" ? "flex w-full flex-col items-stretch gap-1.5 sm:items-center" : "flex flex-wrap gap-1.5", className), children: items.map((text, index) => /* @__PURE__ */ jsx(
    Button,
    {
      size: "sm",
      variant: "secondary",
      className: cn("h-auto max-w-full justify-start whitespace-normal py-1.5 text-left", align === "center" && "sm:justify-center sm:text-center"),
      disabled: disabled || !onPick,
      onClick: () => onPick?.(text, index),
      children: text
    },
    `${idBase}-${index}`
  )) });
}

export { SuggestionList };
//# sourceMappingURL=chunk-476FBMQX.js.map
//# sourceMappingURL=chunk-476FBMQX.js.map