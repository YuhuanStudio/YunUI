"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { FieldContext, type FieldContextValue } from "../lib/field-context";
import { Label } from "./label";
import { FieldError } from "./parts";

export interface FieldLabels {
    /** Beside the label of an `optional` field. @defaultValue "Optional" */
    optional?: string;
    /** The count shown under the control. @defaultValue "12/200", or "12" without a limit */
    count?: (length: number, max: number | undefined) => string;
    /** Spoken as the limit comes near. @defaultValue "8 characters left" / "3 characters too many" */
    left?: (left: number) => string;
}

export interface FieldControlProps {
    id: string;
    "aria-describedby": string | undefined;
    "aria-invalid": true | undefined;
    "aria-required": true | undefined;
}

export interface FieldProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
    label: React.ReactNode;
    /** A line under the control. An `error` takes its place. */
    hint?: React.ReactNode;
    /** The one message of a field that is wrong; the control turns invalid and draws no message of its own. */
    error?: React.ReactNode;
    /** An asterisk, and `aria-required` on the control. */
    required?: boolean;
    /** The word "Optional" beside the label: for a form where most fields are required. */
    optional?: boolean;
    /**
     * Count the characters of the text control inside; its `maxLength` is the limit. It shows while the field has the
     * focus and from four fifths of the limit on; `"always"` keeps it in sight.
     */
    count?: boolean | "always";
    /** A limit that does not stop the typing: the count turns red past it. */
    maxLength?: number;
    /** `stacked`: label over control. `row`: control at the far end (a Switch). `check`: control first (a Checkbox). @defaultValue "stacked" */
    layout?: "stacked" | "row" | "check";
    /** At the far end of the label's line: a link, a small action. */
    action?: React.ReactNode;
    /** The control's id, when the host needs to know it. */
    id?: string;
    labels?: FieldLabels;
    /** One control, or a function that spreads the attributes on a control of the host's own. */
    children: React.ReactNode | ((control: FieldControlProps) => React.ReactNode);
}

const tooMany = (left: number) => (left < 0 ? `${-left} ${left === -1 ? "character" : "characters"} too many` : `${left} ${left === 1 ? "character" : "characters"} left`);

/**
 * A label, a required or optional mark, a hint, an error and a character count, tied to one control by ids. Works with
 * Input, Textarea, NumberInput, PasswordInput, SelectTrigger, CustomSelect, Picker, Combobox, DatePicker, Switch,
 * Checkbox and RadioGroup; they find the field by themselves.
 */
export const Field = React.forwardRef<HTMLDivElement, FieldProps>(function Field(
    { label, hint, error, required = false, optional = false, count: counting = false, maxLength, layout = "stacked", action, id, labels, children, className, onInput, ...props },
    ref,
) {
    const count = !!counting;
    const auto = React.useId();
    const [adopted, setAdopted] = React.useState<string>();
    const controlId = adopted ?? id ?? auto;
    const labelId = `${auto}-label`;
    const [text, setText] = React.useState<{ length: number; max: number | undefined }>({ length: 0, max: undefined });
    const report = React.useCallback((length: number, max: number | undefined) => setText((was) => (was.length === length && was.max === max ? was : { length, max })), []);
    const invalid = !!error;
    const max = maxLength ?? text.max;
    const over = count && max !== undefined && text.length > max;
    const messageId = error ? `${auto}-error` : hint != null ? `${auto}-hint` : undefined;
    const describedBy = [messageId, count ? `${auto}-count` : undefined].filter(Boolean).join(" ") || undefined;

    const value = React.useMemo<FieldContextValue>(
        () => ({ id: controlId, labelId, describedBy, invalid: invalid || over, messaged: invalid, required, report: count ? report : undefined, adopt: setAdopted }),
        [controlId, labelId, describedBy, invalid, over, required, count, report],
    );

    const near = count && max !== undefined && max - text.length <= Math.max(1, Math.floor(max / 10));
    const message = error ? <FieldError id={messageId}>{error}</FieldError> : hint != null ? <p id={messageId} className="m-0 mt-1.5 text-xs text-muted-foreground">{hint}</p> : null;
    // out of sight until it matters, its place kept so that nothing moves
    const calm = counting !== "always" && !(max !== undefined && text.length >= max * 0.8);
    const tally = count ? (
        <span id={`${auto}-count`} data-over={over || undefined} className={cn("shrink-0 text-xs leading-4 tabular-nums", over ? "text-error" : "text-muted-foreground", calm && "invisible group-focus-within/field:visible")}>
            {labels?.count?.(text.length, max) ?? (max === undefined ? String(text.length) : `${text.length}/${max}`)}
        </span>
    ) : null;
    // at the end of the message's line; without a message, at the end of the label's
    const foot = message == null ? null : (
        <div className="flex items-end justify-between gap-3">
            <div className="min-w-0 flex-1">{message}</div>
            {tally}
        </div>
    );
    const end = message == null ? tally : null;
    const name = (
        <Label id={labelId} htmlFor={controlId} size="sm" className={cn("min-w-0 text-foreground", layout !== "stacked" && "mb-0 leading-5")}>
            {label}
            {required ? <span aria-hidden="true" className="ml-0.5 text-error">*</span> : null}
            {optional && !required ? <span className="ml-1.5 text-xs font-normal text-muted-foreground">{labels?.optional ?? "Optional"}</span> : null}
        </Label>
    );
    const control = (
        <FieldContext.Provider value={value}>
            {typeof children === "function" ? children({ id: controlId, "aria-describedby": describedBy, "aria-invalid": invalid || over ? true : undefined, "aria-required": required || undefined }) : children}
        </FieldContext.Provider>
    );

    return (
        <div
            {...props}
            ref={ref}
            data-yunui="field"
            className={cn("group/field min-w-0", className)}
            onInput={(event) => {
                onInput?.(event);
                const target = event.target as HTMLInputElement;
                if (count && target.id === controlId && typeof target.value === "string") report(target.value.length, target.maxLength > 0 ? target.maxLength : text.max);
            }}
        >
            {layout === "stacked" ? (
                <>
                    {action != null || end != null ? (
                        <div className="flex items-baseline justify-between gap-3">
                            {name}
                            <span className="flex shrink-0 items-baseline gap-3 text-xs">
                                {end}
                                {action}
                            </span>
                        </div>
                    ) : name}
                    {control}
                    {foot}
                </>
            ) : layout === "row" ? (
                // the control is centred on the label's first line, however many lines follow it
                <div className="flex items-start justify-between gap-4 py-2">
                    <div className="min-w-0 flex-1">
                        {name}
                        {foot}
                    </div>
                    <span className="flex h-5 shrink-0 items-center gap-3">
                        {end}
                        {action}
                        {control}
                    </span>
                </div>
            ) : (
                <div className="flex items-start gap-2.5">
                    <span className="flex h-5 shrink-0 items-center">{control}</span>
                    <div className="min-w-0 flex-1">
                        {name}
                        {foot}
                    </div>
                    {end}
                    {action}
                </div>
            )}
            {near ? <span role="status" className="sr-only">{(labels?.left ?? tooMany)(max! - text.length)}</span> : <span role="status" className="sr-only" />}
        </div>
    );
});
