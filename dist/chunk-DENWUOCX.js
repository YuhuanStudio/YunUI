"use client";
import { useFieldControl } from './chunk-L7S3OPDA.js';
import { forwardRef } from 'react';
import { jsx } from 'react/jsx-runtime';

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
    uncheckedThumb: "bg-muted-foreground"
  },
  success: {
    checkedTrack: "border-(--success) bg-success-soft",
    uncheckedTrack: "border-edge bg-muted",
    checkedThumb: "bg-(--success)",
    uncheckedThumb: "bg-muted-foreground"
  },
  warning: {
    checkedTrack: "border-(--warning) bg-warning-soft",
    uncheckedTrack: "border-edge bg-muted",
    checkedThumb: "bg-(--warning)",
    uncheckedThumb: "bg-muted-foreground"
  },
  danger: {
    checkedTrack: "border-(--error) bg-error-soft",
    uncheckedTrack: "border-edge bg-muted",
    checkedThumb: "bg-(--error)",
    uncheckedThumb: "bg-muted-foreground"
  }
};
var Switch = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ forwardRef(
  ({ checked, onCheckedChange, disabled = false, size = "sm", variant = "default", className = "", id, label, "aria-describedby": describedBy, ...props }, ref) => {
    const control = useFieldControl({ id, "aria-describedby": describedBy });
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
        id: control.field ? control.id : id,
        "aria-describedby": control.describedBy,
        ...control.field ? { "aria-invalid": control.field.invalid || void 0, "aria-required": control.field.required || void 0 } : {},
        onClick: () => !disabled && onCheckedChange(!checked),
        disabled,
        className: `
                    relative after:absolute after:inset-x-0 after:content-[''] [@media(pointer:coarse)]:after:-inset-3
                    yunui-switch ${sizeClass.track} shrink-0 rounded-full border-2 flex items-center px-0.5
                    transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)
                    focus-ring aria-[invalid=true]:border-(--error) enabled:hover:not-focus-visible:not-aria-invalid:shadow-[0_0_0_4px_var(--color-hover)]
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
//# sourceMappingURL=chunk-DENWUOCX.js.map
//# sourceMappingURL=chunk-DENWUOCX.js.map