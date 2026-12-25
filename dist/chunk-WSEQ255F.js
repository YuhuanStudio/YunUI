"use client";
import { forwardRef } from 'react';
import { jsx } from 'react/jsx-runtime';

// src/primitives/switch.tsx
var sizeClasses = {
  sm: {
    track: "w-9 h-5 after:-inset-y-1",
    thumb: "w-3 h-3",
    thumbTranslate: "translate-x-4"
  },
  md: {
    track: "w-11 h-6 after:-inset-y-0.5",
    thumb: "w-4 h-4",
    thumbTranslate: "translate-x-5"
  }
};
var variantClasses = {
  default: {
    checkedTrack: "border-primary bg-primary/10",
    uncheckedTrack: "border-edge bg-muted",
    checkedThumb: "bg-primary",
    uncheckedThumb: "bg-edge"
  },
  success: {
    checkedTrack: "border-(--success) bg-success-soft",
    uncheckedTrack: "border-edge bg-muted",
    checkedThumb: "bg-(--success)",
    uncheckedThumb: "bg-edge"
  },
  warning: {
    checkedTrack: "border-(--warning) bg-warning-soft",
    uncheckedTrack: "border-edge bg-muted",
    checkedThumb: "bg-(--warning)",
    uncheckedThumb: "bg-edge"
  },
  danger: {
    checkedTrack: "border-(--error) bg-error-soft",
    uncheckedTrack: "border-edge bg-muted",
    checkedThumb: "bg-(--error)",
    uncheckedThumb: "bg-edge"
  }
};
var Switch = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ forwardRef(
  ({ checked, onCheckedChange, disabled = false, size = "sm", variant = "default", className = "", id, label, ...props }, ref) => {
    const sizeClass = sizeClasses[size];
    const variantClass = variantClasses[variant];
    return /* @__PURE__ */ jsx(
      "button",
      {
        ...props,
        ref,
        type: "button",
        role: "switch",
        "aria-checked": checked,
        ...label ? { "aria-label": label } : {},
        id,
        onClick: () => !disabled && onCheckedChange(!checked),
        disabled,
        className: `
                    relative after:absolute after:inset-x-0 after:content-[''] [@media(pointer:coarse)]:after:-inset-3
                    yunui-switch ${sizeClass.track} rounded-full border-2 flex items-center px-0.5
                    transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)
                    focus-ring
                    ${checked ? variantClass.checkedTrack : variantClass.uncheckedTrack}
                    ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                    ${className}
                `,
        children: /* @__PURE__ */ jsx(
          "span",
          {
            className: `
                        yunui-switch-thumb ${sizeClass.thumb} rounded-full transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)
                        ${checked ? variantClass.checkedThumb + " " + sizeClass.thumbTranslate : variantClass.uncheckedThumb + " translate-x-0"}
                        shadow-sm
                    `
          }
        )
      }
    );
  }
); yunuiPart.displayName = "Switch"; return yunuiPart; })();


export { Switch };
//# sourceMappingURL=chunk-WSEQ255F.js.map
//# sourceMappingURL=chunk-WSEQ255F.js.map