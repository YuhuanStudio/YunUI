"use client";

import { type ReactNode } from "react";
import { cn } from "../lib/cn";

// =====================================================
// SETTING ROW
// One labelled row in a settings / preferences list: a title, an optional
// description, and a trailing control slot (a Switch, Select, button…). Stack
// several — the bottom border divides them and the last one drops it.
// =====================================================

export interface SettingRowProps {
    title: ReactNode;
    description?: ReactNode;
    /** The trailing control (e.g. a `<Switch>`). */
    control?: ReactNode;
    /**
     * Below `sm` the control drops under the title and spans the row, so a wide
     * control (an input, a select) never squeezes the label to one character per
     * line. Pass `false` for a small inline control such as a `<Switch>` that
     * should stay beside its label on a phone. @defaultValue true
     */
    stack?: boolean;
    /**
     * Draw the hairline under the row (the last row never has one). Pass `false` where the host
     * keeps cards free of rules and separates rows by spacing alone. @defaultValue true
     */
    divider?: boolean;
    className?: string;
}

export function SettingRow({ title, description, control, stack = true, divider = true, className }: SettingRowProps) {
    return (
        <div
            data-stack={stack ? "sm" : "never"}
            className={cn(
                "flex gap-4",
                divider ? "py-3 border-b border-border last:border-0" : "py-3.5",
                stack ? "flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4" : "items-center justify-between",
                className,
            )}
        >
            <div className="min-w-0 flex-1">
                <div className="text-sm font-medium">{title}</div>
                {description && (
                    <div className="text-xs text-(--text-tertiary) mt-0.5 leading-relaxed whitespace-normal wrap-break-word">
                        {description}
                    </div>
                )}
            </div>
            {control != null && <div className={cn(stack ? "min-w-0 sm:max-w-[60%] sm:shrink-0 [&>*]:max-w-full" : "shrink-0")}>{control}</div>}
        </div>
    );
}
