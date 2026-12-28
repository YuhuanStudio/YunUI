"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { useFieldControl } from "../lib/field-context";
import { Check, Minus } from "lucide-react";

export interface CheckboxProps
    extends Omit<
        ButtonHTMLAttributes<HTMLButtonElement>,
        "checked" | "onChange" | "type" | "role" | "disabled" | "id" | "className"
    > {
    /** Whether the box is checked. `"indeterminate"` shows a dash — for a
     *  select-all that's only partially selected. Defaults to `false`. */
    checked?: boolean | "indeterminate";
    /** Called with the next checked state when toggled (indeterminate → checked).
     *  Optional — omit for a read-only/display checkbox (it won't toggle). */
    onCheckedChange?: (checked: boolean) => void;
    /** Disable interaction and dim the control. */
    disabled?: boolean;
    className?: string;
    /**
     * Element id.
     *
     * This renders a `<button role="checkbox">`. A button is a labelable
     * element, so a wrapping `<label>` or a `<label htmlFor={id}>` names it and
     * toggles it. Without a visible label, pass `aria-label`.
     */
    id?: string;
}

// One element each, made once: a box that stays ticked draws nothing again, however many boxes there are.
const TICK = <Check size={13} strokeWidth={3} />;
const DASH = <Minus size={13} strokeWidth={3} />;

/** Controlled checkbox rendered as an accessible toggle button. Supports an
 *  `indeterminate` state (dash) for partial select-all. */
export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(
    ({ checked = false, onCheckedChange, disabled = false, className = "", id, "aria-describedby": describedBy, ...props }, ref) => {
        const control = useFieldControl({ id, "aria-describedby": describedBy });
        const filled = checked === true || checked === "indeterminate";
        return (
            <button
                // Spread FIRST so the explicit props below still win, but the
                // caller's aria-label / aria-labelledby / data-* actually reach
                // the DOM. They did not before: this component dropped every
                // prop it did not name, so aria-label was silently discarded.
                {...props}
                ref={ref}
                type="button"
                role="checkbox"
                aria-checked={checked === "indeterminate" ? "mixed" : checked}
                id={control.field ? control.id : id}
                aria-describedby={control.describedBy}
                {...(control.field ? { "aria-invalid": control.field.invalid || undefined, "aria-required": control.field.required || undefined } : {})}
                onClick={() => !disabled && onCheckedChange?.(checked !== true)}
                disabled={disabled}
                // Only the box at hand fades: "select all" over a thousand rows ran some six transitions in every one of
                // them, most out of sight, and each told React three times.
                // the box is 18px: the pressable area reaches 24px, and further for a finger
                className={`
                    relative after:absolute after:-inset-[5px] after:content-[''] [@media(pointer:coarse)]:after:-inset-3
                    size-[18px] shrink-0 rounded-md border-2 flex items-center justify-center
                    [&:is(:hover,:focus,:active)]:transition-[color,background-color,border-color,box-shadow,transform] [&:is(:hover,:focus,:active)]:duration-(--dur-fast) [&:is(:hover,:focus,:active)]:ease-(--ease-standard)
                    focus-ring aria-[invalid=true]:border-(--error) enabled:hover:not-focus-visible:not-aria-invalid:shadow-[0_0_0_4px_var(--color-hover)]
                    ${filled
                        ? "bg-primary border-primary text-primary-foreground"
                        : "border-edge bg-transparent enabled:hover:not-aria-invalid:border-primary"
                    }
                    ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                    ${className}
                `}
            >
                {checked === "indeterminate" ? DASH : checked && TICK}
            </button>
        );
    }
);

Checkbox.displayName = "Checkbox";
