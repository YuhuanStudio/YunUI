"use client";

import * as React from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "../lib/cn";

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
                        "w-full px-4 py-3 bg-background border border-border rounded-xl text-base md:text-sm outline-none transition-colors resize-none",
                        "placeholder:text-muted-foreground",
                        "focus:border-ring focus:ring-2 focus:ring-ring/20",
                        "disabled:opacity-50 disabled:cursor-not-allowed",
                        error ? "border-(--error) focus:border-(--error)" : "border-border",
                        className
                    )}
                    {...props}
                />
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
Textarea.displayName = "Textarea";
