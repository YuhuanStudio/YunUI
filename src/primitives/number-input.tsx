"use client";

import * as React from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "../lib/cn";
import { FieldError, fieldBoxClass, IconAction } from "./parts";

interface NumberInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "defaultValue" | "type"> {
    /** Current value (controlled). */
    value?: number;
    /** Starting value of a field the host does not control; the field then keeps its own. */
    defaultValue?: number;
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
    ({ className, value: valueProp, defaultValue, onChange: onChangeProp, min, max, step = 1, error, disabled, labels, id, "aria-describedby": describedBy, ...props }, ref) => {
        const [own, setOwn] = React.useState(defaultValue);
        const uncontrolled = valueProp === undefined && defaultValue !== undefined;
        const value = uncontrolled ? own : valueProp;
        const onChange = (next: number) => {
            if (uncontrolled) setOwn(next);
            onChangeProp?.(next);
        };
        const reactId = React.useId();
        const fieldId = id ?? reactId;
        const errorId = error ? `${fieldId}-error` : undefined;
        const describedByIds = [describedBy, errorId].filter(Boolean).join(" ") || undefined;
        const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
        const base = typeof value === "number" && !Number.isNaN(value) ? value : 0;
        const bump = (delta: number) => onChange(clamp(base + delta));
        const atMin = min != null && base <= min;
        const atMax = max != null && base >= max;
        return (
            <div>
                <div
                    className={cn(
                        fieldBoxClass({ invalid: !!error, disabled }),
                        className
                    )}
                >
                    <IconAction label={labels?.decrement ?? "Decrease"} onClick={() => bump(-step)} disabled={disabled || atMin} className="mx-1">
                        <Minus aria-hidden />
                    </IconAction>
                    <input
                        ref={ref}
                        id={fieldId}
                        type="number"
                        inputMode="numeric"
                        value={typeof value === "number" ? value : ""}
                        onChange={(e) => onChange(e.target.value === "" ? base : clamp(Number(e.target.value)))}
                        min={min}
                        max={max}
                        step={step}
                        disabled={disabled}
                        aria-invalid={error ? true : undefined}
                        aria-describedby={describedByIds}
                        className="yunui-number h-full w-full min-w-0 bg-transparent px-1 text-center text-base md:text-sm outline-none"
                        {...props}
                    />
                    <IconAction label={labels?.increment ?? "Increase"} onClick={() => bump(step)} disabled={disabled || atMax} className="mx-1">
                        <Plus aria-hidden />
                    </IconAction>
                </div>
                {error && (
                    <FieldError id={errorId}>{error}</FieldError>
                )}
            </div>
        );
    }
);
NumberInput.displayName = "NumberInput";
