"use client";
import { forwardRef } from 'react';
import { Minus, Check } from 'lucide-react';
import { jsx } from 'react/jsx-runtime';

// src/primitives/checkbox.tsx
var Checkbox = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ forwardRef(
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
                    relative [@media(pointer:coarse)]:after:absolute [@media(pointer:coarse)]:after:-inset-3 [@media(pointer:coarse)]:after:content-['']
                    size-[18px] shrink-0 rounded-[5px] border-2 flex items-center justify-center
                    transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)
                    outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background
                    ${filled ? "bg-primary border-primary text-primary-foreground" : "border-(--border-strong) bg-transparent hover:border-primary/50"}
                    ${disabled ? (filled ? "opacity-60" : "bg-(--bg-elevated) opacity-70") + " cursor-not-allowed" : "cursor-pointer"}
                    ${className}
                `,
        children: checked === "indeterminate" ? /* @__PURE__ */ jsx(Minus, { size: 13, strokeWidth: 3 }) : checked && /* @__PURE__ */ jsx(Check, { size: 13, strokeWidth: 3 })
      }
    );
  }
); c.displayName = "Checkbox"; return c; })();


export { Checkbox };
//# sourceMappingURL=chunk-LRGXNVPD.js.map
//# sourceMappingURL=chunk-LRGXNVPD.js.map