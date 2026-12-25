"use client";
import { forwardRef } from 'react';
import { jsx } from 'react/jsx-runtime';

// src/primitives/switch.tsx
var sizeClasses = {
  sm: {
    track: "w-8 h-4",
    thumb: "w-2.5 h-2.5",
    thumbTranslate: "translate-x-3.5"
  },
  md: {
    track: "w-11 h-6",
    thumb: "w-4 h-4",
    thumbTranslate: "translate-x-5"
  }
};
var variantClasses = {
  default: {
    checkedTrack: "border-primary bg-primary/10",
    uncheckedTrack: "border-(--border-strong) bg-muted",
    checkedThumb: "bg-primary",
    uncheckedThumb: "bg-(--border-strong)"
  },
  success: {
    checkedTrack: "border-(--success) bg-success-soft",
    uncheckedTrack: "border-(--border-strong) bg-muted",
    checkedThumb: "bg-(--success)",
    uncheckedThumb: "bg-(--border-strong)"
  },
  warning: {
    checkedTrack: "border-(--warning) bg-warning-soft",
    uncheckedTrack: "border-(--border-strong) bg-muted",
    checkedThumb: "bg-(--warning)",
    uncheckedThumb: "bg-(--border-strong)"
  },
  danger: {
    checkedTrack: "border-(--error) bg-error-soft",
    uncheckedTrack: "border-(--border-strong) bg-muted",
    checkedThumb: "bg-(--error)",
    uncheckedThumb: "bg-(--border-strong)"
  }
};
var Switch = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ forwardRef(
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
                    relative [@media(pointer:coarse)]:after:absolute [@media(pointer:coarse)]:after:-inset-3 [@media(pointer:coarse)]:after:content-['']
                    yunui-switch ${sizeClass.track} rounded-full border-2 flex items-center px-0.5
                    transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)
                    outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background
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
); c.displayName = "Switch"; return c; })();


export { Switch };
//# sourceMappingURL=chunk-P5YBJD3U.js.map
//# sourceMappingURL=chunk-P5YBJD3U.js.map