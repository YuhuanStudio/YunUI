"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { Field, type FieldProps } from "../primitives/field";

export interface InspectorProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
    /** What is being edited. */
    title?: React.ReactNode;
    /** At the end of the title's line. */
    action?: React.ReactNode;
}

/**
 * A small card of properties to adjust: sections of `NumberInput` fields two to a line, segmented choices and labelled
 * rows. The host holds every value. After Beautiful UI's `FineTuneCard` (commit d89776f, MIT).
 */
export const Inspector = React.forwardRef<HTMLElement, InspectorProps>(function Inspector({ title, action, className, children, ...props }, ref) {
    const titleId = React.useId();
    return (
        <section ref={ref} aria-labelledby={title != null ? titleId : undefined} data-yunui="inspector" className={cn("w-full max-w-64 overflow-hidden rounded-2xl border border-border bg-card text-foreground", className)} {...props}>
            {title != null || action != null ? (
                <header className="flex min-h-8 items-center justify-between gap-2 pl-3 pr-2 pt-2">
                    <span id={titleId} className="min-w-0 truncate text-ui font-semibold">{title}</span>
                    {action}
                </header>
            ) : null}
            <div className="flex flex-col gap-4 px-3 pb-3 pt-2">{children}</div>
        </section>
    );
});

export interface InspectorSectionProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
    title?: React.ReactNode;
    /** Controls side by side. @defaultValue 2 */
    columns?: 1 | 2;
}

/** A group of an `Inspector`: its children in pairs; an `InspectorRow` takes a whole line. */
export function InspectorSection({ title, columns = 2, className, children, ...props }: InspectorSectionProps) {
    const titleId = React.useId();
    return (
        <div role="group" aria-labelledby={title != null ? titleId : undefined} className={className} {...props}>
            {title != null ? <div id={titleId} className="mb-2 text-2xs font-medium text-muted-foreground">{title}</div> : null}
            <div className={cn("grid items-start gap-2", columns === 2 ? "grid-cols-2" : "grid-cols-1")}>{children}</div>
        </div>
    );
}

export type InspectorRowProps = Omit<FieldProps, "layout">;

/** A label and, at the far end, its control. It is a `Field`, so the two are tied. */
export function InspectorRow({ className, children, ...props }: InspectorRowProps) {
    return (
        <Field {...props} layout="row" className={cn("col-span-full [&_label]:text-xs [&_label]:font-normal [&_label]:text-muted-foreground [&>div]:min-h-7", className)}>
            {typeof children === "function" ? (control) => <div className="w-32 shrink-0">{children(control)}</div> : <div className="flex w-32 shrink-0 justify-end">{children}</div>}
        </Field>
    );
}
