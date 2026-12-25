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
     * Whether the control drops under the text below `sm`. Left out, the control decides: a switch, checkbox
     * or button stays at the right at every width, and only a wide one (an input, a select, a slider, a
     * segmented choice) goes under, so it never squeezes the label. Pass `true` or `false` to decide yourself.
     */
    stack?: boolean;
    /**
     * Draw the hairline under the row (the last row never has one). Pass `false` where the host
     * keeps cards free of rules and separates rows by spacing alone. @defaultValue true
     */
    divider?: boolean;
    className?: string;
}

// A row is "wide" when its control holds something that needs a line to itself. The class names are written out
// in full so that Tailwind can read them.
const WIDE_CONTROL = "max-sm:has-[>[data-setting-control]_:is(input:not([type=checkbox]):not([type=radio]),textarea,select,[role=combobox],[aria-haspopup=listbox],[role=radiogroup],[role=tablist],[role=slider])]:flex-col max-sm:has-[>[data-setting-control]_:is(input:not([type=checkbox]):not([type=radio]),textarea,select,[role=combobox],[aria-haspopup=listbox],[role=radiogroup],[role=tablist],[role=slider])]:items-stretch max-sm:has-[>[data-setting-control]_:is(input:not([type=checkbox]):not([type=radio]),textarea,select,[role=combobox],[aria-haspopup=listbox],[role=radiogroup],[role=tablist],[role=slider])]:gap-2";

export function SettingRow({ title, description, control, stack, divider = true, className }: SettingRowProps) {
    return (
        <div
            data-stack={stack === undefined ? "auto" : stack ? "sm" : "never"}
            className={cn(
                "flex min-h-11 gap-4 py-3",
                divider && "border-b border-hairline last:border-0",
                stack ? "flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4" : "items-center justify-between",
                stack === undefined && WIDE_CONTROL,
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
            {control != null && <div data-setting-control="" className={cn(stack === false ? "shrink-0" : "min-w-0 sm:max-w-[60%] sm:shrink-0 [&>*]:max-w-full", stack === undefined && "shrink-0")}>{control}</div>}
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
                <div className="flex min-h-6 items-end justify-between gap-3 px-1">
                    {title != null && <h3 className="m-0 text-xs font-medium text-muted-foreground">{title}</h3>}
                    {action}
                </div>
            )}
            <div className="flex-1 rounded-2xl border border-border bg-card px-4">{children}</div>
            {footer != null && <p className="m-0 px-1 text-xs text-muted-foreground">{footer}</p>}
        </section>
    );
}
