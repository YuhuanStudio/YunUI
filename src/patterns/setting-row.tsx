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
     * Whether the control drops under the text where the row itself is narrow (under 30rem, whatever the screen
     * measures). Left out, the control decides: a switch, checkbox or button stays at the right at every width, and
     * only a wide one (an input, a select, a slider, a segmented choice) goes under, so it never squeezes the label.
     * Pass `true` or `false` to decide yourself.
     */
    stack?: boolean;
    /**
     * Draw the hairline under the row (the last row never has one). Pass `false` where the host
     * keeps cards free of rules and separates rows by spacing alone. @defaultValue true
     */
    divider?: boolean;
    className?: string;
}

// When the control goes under the text is decided by the row's own width: `.yunui-setting-row` in yunui.css.
export function SettingRow({ title, description, control, stack, divider = true, className }: SettingRowProps) {
    return (
        <div
            data-stack={stack === undefined ? "auto" : stack ? "sm" : "never"}
            className={cn(
                "yunui-setting-row flex min-h-11 w-full flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3",
                // design-ok: rows of settings would run together; the card's padding keeps the line off its edges
                divider && "border-b border-hairline last:border-0",
                className,
            )}
        >
            <div className="min-w-0 flex-1">
                <div className="break-words text-ui font-medium">{title}</div>
                {description && (
                    <div className="text-xs text-muted-foreground whitespace-normal wrap-break-word">
                        {description}
                    </div>
                )}
            </div>
            {control != null && <div data-setting-control="" className={cn("shrink-0 yunui-fit-width", stack !== false && "max-w-full")}>{control}</div>}
        </div>
    );
}

// =====================================================
// SETTINGS GROUP
// A titled card of SettingRows (the grouped look of iOS / macOS settings): a
// small heading above, the rows inside one rounded surface divided by hairlines,
// and an optional footnote below. Non-row content (a grid of choices, a form)
// can sit inside too; give it its own vertical padding.
// =====================================================

export interface SettingsGroupProps {
    /** Small heading above the card. */
    title?: ReactNode;
    /** Footnote under the card (what these settings do, a caveat…). */
    footer?: ReactNode;
    /** Shown on the right of the heading (a reset link, a count…). */
    action?: ReactNode;
    children: ReactNode;
    className?: string;
}

export function SettingsGroup({ title, footer, action, children, className }: SettingsGroupProps) {
    return (
        <section className={cn("flex flex-col gap-2", className)}>
            {(title != null || action != null) && (
                <div className="flex min-h-6 items-center justify-between gap-3 px-1">
                    {title != null ? <h3 className="m-0 text-xs font-medium text-muted-foreground">{title}</h3> : <span />}
                    {action}
                </div>
            )}
            <div className="flex-1 rounded-2xl border border-border bg-card px-4">{children}</div>
            {footer != null && <p className="m-0 px-1 text-xs text-muted-foreground">{footer}</p>}
        </section>
    );
}
