"use client";

import * as React from "react";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { cn } from "../lib/cn";
import { type InputProps } from "./input";

interface PasswordInputProps extends Omit<InputProps, "icon" | "type"> {
    /** Accessible labels for the reveal toggle (English defaults). */
    labels?: { show?: string; hide?: string };
}

/** Password field with a show/hide reveal toggle; same styling + error API as Input. */
export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
    ({ className, error, id, labels, disabled, "aria-describedby": describedBy, ...props }, ref) => {
        const [show, setShow] = React.useState(false);
        const reactId = React.useId();
        const fieldId = id ?? reactId;
        const errorId = error ? `${fieldId}-error` : undefined;
        const describedByIds = [describedBy, errorId].filter(Boolean).join(" ") || undefined;
        return (
            <div>
                {/* Flex row (not an absolutely-positioned button) so the reveal
                    toggle is reliably INSIDE the field across browsers (Safari
                    mis-placed the absolute button outside the input). */}
                <div
                    className={cn(
                        "flex items-center h-10 rounded-xl border border-border bg-background transition-colors",
                        "focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20",
                        error ? "border-(--error) focus:border-(--error)" : "border-border",
                        disabled && "opacity-50",
                        className
                    )}
                >
                    <input
                        ref={ref}
                        id={fieldId}
                        type={show ? "text" : "password"}
                        aria-invalid={error ? true : undefined}
                        aria-describedby={describedByIds}
                        disabled={disabled}
                        className="min-w-0 flex-1 h-full bg-transparent rounded-xl px-4 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
                        {...props}
                    />
                    <button
                        type="button"
                        onClick={() => setShow((s) => !s)}
                        aria-label={show ? labels?.hide ?? "Hide password" : labels?.show ?? "Show password"}
                        aria-pressed={show}
                        tabIndex={-1}
                        disabled={disabled}
                        className="shrink-0 px-3 text-muted-foreground hover:text-foreground rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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
PasswordInput.displayName = "PasswordInput";
