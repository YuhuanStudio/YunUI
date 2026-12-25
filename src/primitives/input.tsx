"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { FieldError, fieldClass } from "./parts";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    /** Leading icon rendered inside the field on the left. */
    icon?: React.ReactNode;
    /** Error message shown below the field; also switches the border to a red error style. */
    error?: string;
}

/** Single-line text input with an optional leading icon and inline error message. */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, icon, error, id, "aria-describedby": describedBy, ...props }, ref) => {
        const reactId = React.useId();
        const fieldId = id ?? reactId;
        const errorId = error ? `${fieldId}-error` : undefined;
        // Associate the inline error with the field so screen readers announce it.
        const describedByIds = [describedBy, errorId].filter(Boolean).join(" ") || undefined;
        return (
            <div>
                {/* Keep positioned adornments relative to the field itself. The
                    error row changes the outer wrapper's height and must never
                    move an icon away from the input's vertical centre. */}
                <div className="relative">
                    {icon && (
                        <div aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                            {icon}
                        </div>
                    )}
                    <input
                        ref={ref}
                        id={fieldId}
                        aria-invalid={error ? true : undefined}
                        aria-describedby={describedByIds}
                        className={cn(
                            fieldClass({ invalid: !!error }),
                            icon && "pl-9",
                            className
                        )}
                        {...props}
                    />
                </div>
                {error && (
                    <FieldError id={errorId}>{error}</FieldError>
                )}
            </div>
        );
    }
);
Input.displayName = "Input";
