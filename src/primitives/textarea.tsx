"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { useFieldControl } from "../lib/field-context";
import { fitHeight, sizesItself } from "../lib/fit-textarea";
import { useKeptRef } from "../lib/lazy-overlay";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { FieldError, fieldClass } from "./parts";

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    /** Error message shown below the field; also switches the border to a red error style. */
    error?: string;
    /** As tall as its text: from `rows` (2 by default) up to `maxRows`, scrolling beyond. */
    autoGrow?: boolean;
    /** With `autoGrow`. @defaultValue 10 */
    maxRows?: number;
}

/** `rows` lines and the field's own padding and border. */
const lines = (rows: number) => `calc(${rows}lh + 1rem + 2px)`;

/** Multi-line text input with an inline error message. */
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ className, error, id, "aria-describedby": describedBy, autoGrow = false, maxRows = 10, rows, style, onInput, ...props }, ref) => {
        const { field, id: fieldId, describedBy: described } = useFieldControl({ id, "aria-describedby": describedBy, value: props.value, defaultValue: props.defaultValue, maxLength: props.maxLength });
        const own = field?.messaged ? undefined : error;
        const invalid = !!error || !!field?.invalid;
        const errorId = own ? `${fieldId}-error` : undefined;
        const describedByIds = [described, errorId].filter(Boolean).join(" ") || undefined;
        const node = React.useRef<HTMLTextAreaElement>(null);
        const fit = () => {
            const el = node.current;
            if (!autoGrow || !el || sizesItself()) return;
            const css = getComputedStyle(el);
            fitHeight(el, (parseFloat(css.lineHeight) || 20) * maxRows + parseFloat(css.paddingTop) + parseFloat(css.paddingBottom) + 2);
        };
        useIsomorphicLayoutEffect(fit, [autoGrow, maxRows, props.value]);
        return (
            <div>
                <textarea
                    ref={useKeptRef(node, ref)}
                    id={fieldId}
                    aria-invalid={invalid || undefined}
                    aria-required={field?.required || undefined}
                    aria-describedby={describedByIds}
                    className={cn(
                        fieldClass({ invalid }),
                        "h-auto resize-none rounded-2xl py-2",
                        autoGrow && "[field-sizing:content]",
                        className
                    )}
                    rows={autoGrow ? rows ?? 2 : rows}
                    style={autoGrow ? { minHeight: lines(rows ?? 2), maxHeight: lines(maxRows), ...style } : style}
                    onInput={(event) => {
                        onInput?.(event);
                        fit();
                    }}
                    {...props}
                />
                {own && (
                    <FieldError id={errorId}>{own}</FieldError>
                )}
            </div>
        );
    }
);
Textarea.displayName = "Textarea";
