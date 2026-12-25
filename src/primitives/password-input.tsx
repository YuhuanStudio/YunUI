"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "../lib/cn";
import { FieldError, fieldBoxClass, IconAction } from "./parts";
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
                        fieldBoxClass({ invalid: !!error, disabled }),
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
                        className="min-w-0 flex-1 h-full bg-transparent px-3 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
                        {...props}
                    />
                    <IconAction label={show ? labels?.hide ?? "Hide password" : labels?.show ?? "Show password"} aria-pressed={show} tabIndex={-1} disabled={disabled} onClick={() => setShow((s) => !s)} className="mr-1.5">
                        {show ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
                    </IconAction>
                </div>
                {error && (
                    <FieldError id={errorId}>{error}</FieldError>
                )}
            </div>
        );
    }
);
PasswordInput.displayName = "PasswordInput";
