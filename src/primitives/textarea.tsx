"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { FieldError, fieldClass } from "./parts";

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    /** Error message shown below the field; also switches the border to a red error style. */
    error?: string;
}

/** Multi-line text input with an inline error message. */
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ className, error, id, "aria-describedby": describedBy, ...props }, ref) => {
        const reactId = React.useId();
        const fieldId = id ?? reactId;
        const errorId = error ? `${fieldId}-error` : undefined;
        const describedByIds = [describedBy, errorId].filter(Boolean).join(" ") || undefined;
        return (
            <div>
                <textarea
                    ref={ref}
                    id={fieldId}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={describedByIds}
                    className={cn(
                        fieldClass({ invalid: !!error }),
                        "h-auto resize-none rounded-2xl py-2",
                        className
                    )}
                    {...props}
                />
                {error && (
                    <FieldError id={errorId}>{error}</FieldError>
                )}
            </div>
        );
    }
);
Textarea.displayName = "Textarea";
