"use client";
import { forwardRef } from 'react';
import { Minus, Check } from 'lucide-react';
import { jsx } from 'react/jsx-runtime';

// src/primitives/checkbox.tsx
var Checkbox = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ forwardRef(
  ({ checked = false, onCheckedChange, disabled = false, className = "", id, ...props }, ref) => {
    const filled = checked === true || checked === "indeterminate";
    return /* @__PURE__ */ jsx(
      "button",
      {
        ...props,
        ref,
        type: "button",
        role: "checkbox",
        "aria-checked": checked === "indeterminate" ? "mixed" : checked,
        id,
        onClick: () => !disabled && onCheckedChange?.(checked !== true),
        disabled,
        className: `
                    relative after:absolute after:-inset-[5px] after:content-[''] [@media(pointer:coarse)]:after:-inset-3
                    size-[18px] shrink-0 rounded-md border-2 flex items-center justify-center
                    [&:is(:hover,:focus,:active)]:transition-[color,background-color,border-color,box-shadow,transform] [&:is(:hover,:focus,:active)]:duration-(--dur-fast) [&:is(:hover,:focus,:active)]:ease-(--ease-standard)
                    focus-ring
                    ${filled ? "bg-primary border-primary text-primary-foreground" : "border-edge bg-transparent enabled:hover:border-primary"}
                    ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                    ${className}
                `,
        children: checked === "indeterminate" ? /* @__PURE__ */ jsx(Minus, { size: 13, strokeWidth: 3 }) : checked && /* @__PURE__ */ jsx(Check, { size: 13, strokeWidth: 3 })
      }
    );
  }
); yunuiPart.displayName = "Checkbox"; return yunuiPart; })();


export { Checkbox };
//# sourceMappingURL=chunk-Z3DEL5WB.js.map
//# sourceMappingURL=chunk-Z3DEL5WB.js.map