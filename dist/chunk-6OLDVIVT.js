"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsx } from 'react/jsx-runtime';

function EmptyValue({ label, why, className, ...rest }) {
  const description = why ?? (typeof label === "string" ? label : void 0);
  return /* @__PURE__ */ jsx(
    "span",
    {
      "data-yunui": "empty-value",
      title: description,
      className: cn("text-sm font-normal text-muted-foreground", className),
      ...rest,
      children: label
    }
  );
}

export { EmptyValue };
//# sourceMappingURL=chunk-6OLDVIVT.js.map
//# sourceMappingURL=chunk-6OLDVIVT.js.map