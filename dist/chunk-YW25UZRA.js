"use client";
import { Button } from './chunk-ZEY7FKEQ.js';
import { cn } from './chunk-B6TUHL4I.js';
import { CornerDownRight } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

function SuggestionList({ items, onPick, idBase, disabled, align = "start", className }) {
  const centred = align === "center";
  return /* @__PURE__ */ jsx("div", { className: cn("flex min-w-0", centred ? "w-full flex-wrap justify-center gap-1.5" : "-ml-2 flex-col items-start", className), children: items.map((text, index) => /* @__PURE__ */ jsxs(
    Button,
    {
      size: "sm",
      variant: centred ? "outline" : "ghost",
      className: cn("h-auto min-h-7 max-w-full whitespace-normal py-1 [overflow-wrap:anywhere]", centred ? "rounded-full px-3 text-center" : "justify-start gap-2 px-2 text-left"),
      disabled: disabled || !onPick,
      onClick: () => onPick?.(text, index),
      children: [
        centred ? null : /* @__PURE__ */ jsx(CornerDownRight, { "aria-hidden": true, className: "size-3.5 shrink-0 text-muted-foreground" }),
        text
      ]
    },
    `${idBase}-${index}`
  )) });
}

export { SuggestionList };
//# sourceMappingURL=chunk-YW25UZRA.js.map
//# sourceMappingURL=chunk-YW25UZRA.js.map