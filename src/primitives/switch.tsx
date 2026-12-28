"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { useFieldControl } from "../lib/field-context";

export interface SwitchProps extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "onChange" | "onClick" | "disabled" | "id" | "className" | "type"
> {
    /** Whether the switch is on (controlled). */
    checked: boolean;
    /** Called with the next checked state when toggled. */
    onCheckedChange: (checked: boolean) => void;
    /** Disable interaction and dim the control. */
    disabled?: boolean;
    /** Size: `sm` (default) or `md`. */
    size?: "sm" | "md";
    /** Checked-state color: `default`, `success`, `warning`, or `danger`. */
    variant?: "default" | "success" | "warning" | "danger";
    className?: string;
    /**
     * Accessible name. A `role="switch"` with no name is announced as an
     * unlabelled control, and this one has no text of its own — so either pass
     * this or pair the switch with a `<Label htmlFor>` via `id`.
     */
    label?: string;
    /** Element id (e.g. to pair with a `<label htmlFor>`). */
    id?: string;
}

const sizeClasses = {
    sm: {
        track: "w-9 h-5 after:-inset-y-1",
        thumb: "w-3 h-3",
        thumbTranslate: "translate-x-4",
    },
    md: {
        track: "w-11 h-6 after:-inset-y-0.5",
        thumb: "w-4 h-4",
        thumbTranslate: "translate-x-5",
    },
};

const variantClasses = {
    default: {
        checkedTrack: "border-primary bg-primary/10",
        uncheckedTrack: "border-edge bg-muted",
        checkedThumb: "bg-primary",
        uncheckedThumb: "bg-muted-foreground",
    },
    success: {
        checkedTrack: "border-(--success) bg-success-soft",
        uncheckedTrack: "border-edge bg-muted",
        checkedThumb: "bg-(--success)",
        uncheckedThumb: "bg-muted-foreground",
    },
    warning: {
        checkedTrack: "border-(--warning) bg-warning-soft",
        uncheckedTrack: "border-edge bg-muted",
        checkedThumb: "bg-(--warning)",
        uncheckedThumb: "bg-muted-foreground",
    },
    danger: {
        checkedTrack: "border-(--error) bg-error-soft",
        uncheckedTrack: "border-edge bg-muted",
        checkedThumb: "bg-(--error)",
        uncheckedThumb: "bg-muted-foreground",
    },
};

/** Controlled on/off toggle rendered as an accessible switch button. */
export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
    ({ checked, onCheckedChange, disabled = false, size = "sm", variant = "default", className = "", id, label, "aria-describedby": describedBy, ...props }, ref) => {
        const control = useFieldControl({ id, "aria-describedby": describedBy });
        const sizeClass = sizeClasses[size];
        const variantClass = variantClasses[variant];

        return (
            <button
                {...props}
                ref={ref}
                type="button"
                role="switch"
                aria-checked={checked}
                // Only when `label` is given: this sits AFTER {...props}, so an
                // unconditional `aria-label={label}` would blank out an
                // aria-label the caller passed directly.
                {...(label ? { "aria-label": label } : {})}
                id={control.field ? control.id : id}
                aria-describedby={control.describedBy}
                {...(control.field ? { "aria-invalid": control.field.invalid || undefined, "aria-required": control.field.required || undefined } : {})}
                onClick={() => !disabled && onCheckedChange(!checked)}
                disabled={disabled}
                // the pressable area is at least 24px tall, and reaches further for a finger
                className={`
                    relative after:absolute after:inset-x-0 after:content-[''] [@media(pointer:coarse)]:after:-inset-3
                    yunui-switch ${sizeClass.track} shrink-0 rounded-full border-2 flex items-center px-0.5
                    transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)
                    focus-ring aria-[invalid=true]:border-(--error) enabled:hover:not-focus-visible:not-aria-invalid:shadow-[0_0_0_4px_var(--color-hover)]
                    ${checked ? variantClass.checkedTrack : variantClass.uncheckedTrack}
                    ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                    ${className}
                `}
            >
                <span
                    className={`
                        yunui-switch-thumb ${sizeClass.thumb} rounded-full transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)
                        ${checked ? variantClass.checkedThumb + " " + sizeClass.thumbTranslate : variantClass.uncheckedThumb + " translate-x-0"}
                        shadow-sm
                    `}
                />
            </button>
        );
    }
);

Switch.displayName = "Switch";
