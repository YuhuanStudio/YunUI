"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "../lib/cn";
import { useFieldControl } from "../lib/field-context";
import { FieldError, fieldBoxClass, IconAction } from "./parts";
import { type InputProps } from "./input";

interface PasswordInputProps extends Omit<InputProps, "icon" | "type" | "prefix" | "unit" | "suffix" | "clearable" | "clearLabel"> {
    /** Accessible labels for the reveal toggle (English defaults). */
    labels?: { show?: string; hide?: string };
}

/** Password field with a show/hide reveal toggle; same styling + error API as Input. */
export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
    ({ className, error, id, labels, disabled, "aria-describedby": describedBy, ...props }, ref) => {
        const [show, setShow] = React.useState(false);
        const { field, id: fieldId, describedBy: described } = useFieldControl({ id, "aria-describedby": describedBy, value: props.value, defaultValue: props.defaultValue, maxLength: props.maxLength });
        const own = field?.messaged ? undefined : error;
        const invalid = !!error || !!field?.invalid;
        const errorId = own ? `${fieldId}-error` : undefined;
        const describedByIds = [described, errorId].filter(Boolean).join(" ") || undefined;
        return (
            <div>
                {/* Flex row (not an absolutely-positioned button) so the reveal
                    toggle is reliably INSIDE the field across browsers (Safari
                    mis-placed the absolute button outside the input). */}
                <div
                    className={cn(
                        fieldBoxClass({ invalid, disabled }),
                        className
                    )}
                >
                    <input
                        ref={ref}
                        id={fieldId}
                        type={show ? "text" : "password"}
                        aria-invalid={invalid || undefined}
                        aria-required={field?.required || undefined}
                        aria-describedby={describedByIds}
                        disabled={disabled}
                        className="min-w-0 flex-1 h-full bg-transparent px-3 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
                        {...props}
                    />
                    <IconAction label={show ? labels?.hide ?? "Hide password" : labels?.show ?? "Show password"} aria-pressed={show} tabIndex={-1} disabled={disabled} onClick={() => setShow((s) => !s)} className="mr-1.5">
                        {show ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
                    </IconAction>
                </div>
                {own && (
                    <FieldError id={errorId}>{own}</FieldError>
                )}
            </div>
        );
    }
);
PasswordInput.displayName = "PasswordInput";
