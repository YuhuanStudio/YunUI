"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "../lib/cn";
import { useFieldControl } from "../lib/field-context";
import { useKeptRef } from "../lib/lazy-overlay";
import { FieldError, fieldBoxClass, fieldClass, IconAction } from "./parts";

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "prefix"> {
    /** Leading icon rendered inside the field on the left. */
    icon?: React.ReactNode;
    /** Error message shown below the field; also switches the border to a red error style. */
    error?: string;
    /** Fixed text before what is typed, such as `https://` or `$`. Read with the field. */
    prefix?: React.ReactNode;
    /** What the number is in, such as `USD` or `ms`, at the end of the field. Read with the field. */
    unit?: React.ReactNode;
    /** Anything at the very end: words, a mark or an `IconButton`. */
    suffix?: React.ReactNode;
    /** A button that empties the field while it holds something. `onChange` hears of it as of any typing. */
    clearable?: boolean;
    /** Name of that button. @defaultValue "Clear" */
    clearLabel?: string;
}

/** Puts text into an input so that React's `onChange` hears of it. */
function write(input: HTMLInputElement, text: string) {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, text);
    input.dispatchEvent(new Event("input", { bubbles: true }));
}

/** Single-line text input, with room beside the text for an icon, a prefix, a unit, actions and an error message. */
export const Input = React.forwardRef<HTMLInputElement, InputProps>((all, ref) => {
    const { className, icon, error, id, prefix, unit, suffix, clearable, clearLabel, onChange, "aria-describedby": describedBy, ...props } = all;
    // Which markup is drawn goes by the props being passed, not by their values: a `suffix` that comes and goes must
    // not remount the input and take the focus with it.
    const boxed = "prefix" in all || "unit" in all || "suffix" in all || !!clearable;
    const { field, id: fieldId, describedBy: described } = useFieldControl({ id, "aria-describedby": describedBy, value: props.value, defaultValue: props.defaultValue, maxLength: props.maxLength });
    // a Field around it that has a message of its own is the one that speaks
    const own = field?.messaged ? undefined : error;
    const invalid = !!error || !!field?.invalid;
    const errorId = own ? `${fieldId}-error` : undefined;
    const prefixId = prefix ? `${fieldId}-prefix` : undefined;
    const unitId = unit ? `${fieldId}-unit` : undefined;
    // Associate the inline error with the field so screen readers announce it.
    const describedByIds = [described, prefixId, unitId, errorId].filter(Boolean).join(" ") || undefined;

    const node = React.useRef<HTMLInputElement>(null);
    const setRef = useKeptRef(node, ref);
    const [typed, setTyped] = React.useState(() => String(props.defaultValue ?? "") !== "");
    const filled = props.value !== undefined ? String(props.value) !== "" : typed;

    const input = (inner: string) => (
        <input
            ref={setRef}
            id={fieldId}
            aria-invalid={invalid || undefined}
            aria-required={field?.required || undefined}
            aria-describedby={describedByIds}
            className={inner}
            onChange={clearable ? (event) => { setTyped(event.target.value !== ""); onChange?.(event); } : onChange}
            {...props}
        />
    );
    const words = "shrink-0 select-none whitespace-nowrap text-muted-foreground";

    return (
        <div>
            {boxed ? (
                <div
                    data-yunui="input-box"
                    // a press on the words or the room beside them goes to the input
                    onMouseDown={(event) => {
                        if ((event.target as HTMLElement).closest("input,button,a,[role=button]")) return;
                        event.preventDefault();
                        node.current?.focus();
                    }}
                    className={cn(fieldBoxClass({ invalid, disabled: props.disabled }), "cursor-text", !invalid && !props.disabled && "hover:not-focus-within:border-edge", className)}
                >
                    {icon && <span aria-hidden="true" className="flex shrink-0 pl-3 text-muted-foreground">{icon}</span>}
                    {prefix ? <span id={prefixId} className={cn(words, icon ? "pl-2" : "pl-3.5")}>{prefix}</span> : null}
                    {input(cn(
                        "h-full w-full min-w-0 flex-1 rounded-[inherit] bg-transparent outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
                        prefix ? "pl-1" : icon ? "pl-2" : "pl-3.5",
                        "pr-1.5",
                    ))}
                    {clearable && (
                        // kept in its place while empty, so that the text never shifts
                        <IconAction
                            label={clearLabel ?? "Clear"}
                            disabled={props.disabled || props.readOnly}
                            onClick={() => { write(node.current!, ""); node.current!.focus(); }}
                            className={cn("mr-1", !filled && "invisible")}
                        >
                            <X aria-hidden />
                        </IconAction>
                    )}
                    {unit ? <span id={unitId} className={cn(words, "text-xs", suffix ? "pr-2" : "pr-3.5")}>{unit}</span> : null}
                    {typeof suffix === "string" || typeof suffix === "number"
                        ? <span className={cn(words, "pr-3.5 text-xs")}>{suffix}</span>
                        : suffix ? <span className="flex shrink-0 items-center gap-1 pr-1">{suffix}</span> : !unit && <span className="w-1.5 shrink-0" />}
                </div>
            ) : (
                // Keep positioned adornments relative to the field itself. The error row changes the outer
                // wrapper's height and must never move an icon away from the input's vertical centre.
                <div className="relative">
                    {icon && (
                        <div aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                            {icon}
                        </div>
                    )}
                    {input(cn(fieldClass({ invalid }), icon && "pl-9", className))}
                </div>
            )}
            {own && (
                <FieldError id={errorId}>{own}</FieldError>
            )}
        </div>
    );
});
Input.displayName = "Input";
