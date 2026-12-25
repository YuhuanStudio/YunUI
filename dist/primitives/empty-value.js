"use client";
import { jsx } from 'react/jsx-runtime';
import { cn } from '../lib/cn.js';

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
//# sourceMappingURL=empty-value.js.map
//# sourceMappingURL=empty-value.js.map