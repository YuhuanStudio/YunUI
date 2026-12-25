"use client";

import * as React from "react";
import { AlertCircle, Minus, Plus } from "lucide-react";
import { cn } from "../lib/cn";

interface NumberInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "type"> {
    /** Current value (controlled). */
    value?: number;
    /** Called with the next clamped value. */
    onChange?: (value: number) => void;
    min?: number;
    max?: number;
    /** Increment/decrement step. @defaultValue 1 */
    step?: number;
    /** Error message shown below the field; also switches the border to a red error style. */
    error?: string;
    /** Accessible labels for the steppers (English defaults). */
    labels?: { increment?: string; decrement?: string };
}

/** Numeric field with −/+ steppers, min/max clamping, and the Input error API. */
export const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
    ({ className, value, onChange, min, max, step = 1, error, disabled, labels, id, "aria-describedby": describedBy, ...props }, ref) => {
        const reactId = React.useId();
        const fieldId = id ?? reactId;
        const errorId = error ? `${fieldId}-error` : undefined;
        const describedByIds = [describedBy, errorId].filter(Boolean).join(" ") || undefined;
        const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
        const base = typeof value === "number" && !Number.isNaN(value) ? value : 0;
        const bump = (delta: number) => onChange?.(clamp(base + delta));
        const atMin = min != null && base <= min;
        const atMax = max != null && base >= max;
        const stepBtn =
            "flex h-10 w-10 shrink-0 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
        return (
            <div>
                <div
                    className={cn(
                        "relative flex items-stretch rounded-xl border border-border bg-background transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20",
                        error ? "border-(--error) focus:border-(--error)" : "border-border",
                        disabled && "opacity-50",
                        className
                    )}
                >
                    <button
                        type="button"
                        onClick={() => bump(-step)}
                        disabled={disabled || atMin}
                        aria-label={labels?.decrement ?? "Decrease"}
                        className={cn(stepBtn, "rounded-l-xl")}
                    >
                        <Minus className="w-4 h-4" />
                    </button>
                    <input
                        ref={ref}
                        id={fieldId}
                        type="number"
                        inputMode="numeric"
                        value={typeof value === "number" ? value : ""}
                        onChange={(e) => onChange?.(e.target.value === "" ? base : clamp(Number(e.target.value)))}
                        min={min}
                        max={max}
                        step={step}
                        disabled={disabled}
                        aria-invalid={error ? true : undefined}
                        aria-describedby={describedByIds}
                        className="yunui-number w-full min-w-0 bg-transparent px-1 text-center text-base md:text-sm outline-none"
                        {...props}
                    />
                    <button
                        type="button"
                        onClick={() => bump(step)}
                        disabled={disabled || atMax}
                        aria-label={labels?.increment ?? "Increase"}
                        className={cn(stepBtn, "rounded-r-xl")}
                    >
                        <Plus className="w-4 h-4" />
                    </button>
                </div>
                {error && (
                    <p id={errorId} className="mt-1.5 flex items-start gap-1 text-xs leading-4 text-error">
                        <AlertCircle aria-hidden="true" className="mt-px size-3 shrink-0" />
                        {error}
                    </p>
                )}
            </div>
        );
    }
);
NumberInput.displayName = "NumberInput";
