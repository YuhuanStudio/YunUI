"use client";

import { type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { cn } from "../lib/cn";
import { MotionNumber } from "../primitives/motion-number";

/**
 * The one card for a figure: icon and label, trend at the right, the number, a note under it. `compact` is the same
 * card with less padding.
 */
// The colour is on the number only: a tinted card beside plain ones read as an alert, not as a figure.
const TONES: Record<string, string> = {
    warning: "text-warning",
    success: "text-success",
    info: "text-info",
    error: "text-error",
    accent: "text-[color:var(--accent-ink,var(--accent))]",
    // Colour names from before the semantic ones.
    amber: "text-warning",
    emerald: "text-success",
    blue: "text-info",
    red: "text-error",
    purple: "text-[color:var(--accent-ink,var(--accent))]",
};

/** Other attributes (`id`, `title`, `data-*`, `aria-*`) go to the card. */
export interface StatCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /** Optional leading icon component (e.g. a Lucide icon). */
    icon?: ElementType;
    /** Metric name. */
    label: string;
    /** The metric value (string, number, or node). */
    value: ReactNode;
    /** Optional supporting line under the value. */
    subtext?: ReactNode;
    /**
     * Let the sub-line wrap under compact density, where it is otherwise one line with an ellipsis. `2` also keeps the
     * room of two lines, with or without a `subtext`, so the card holds its height. @defaultValue false
     */
    wrapSubtext?: boolean | 2;
    /** Unit after the value, smaller and quieter. */
    unit?: ReactNode;
    /** Optional trend indicator: percent `value` plus whether it's `positive` (up/green) or down/red. */
    trend?: {
        value: number;
        positive: boolean;
        /** Arrow direction, independent of whether the change is good. Defaults to `positive` up / down. */
        direction?: "up" | "down";
        /** Calm tone: muted ink instead of success/error, so the arrow alone carries direction. */
        neutral?: boolean;
        /** Replaces the formatted percent (e.g. ">100%" for a capped change). */
        label?: string;
    };
    /** Colour of the number: `success`, `warning`, `error`, `info` or `accent`. */
    tone?: keyof typeof TONES | string;
    /** Stagger entrance delay in ms. */
    delay?: number;
    /** @deprecated No effect: every stat card has one layout now. */
    inline?: boolean;
    /** @deprecated No effect: every stat card has one layout now. */
    valueFirst?: boolean;
    /** Dense tile: 12px of padding instead of 16 (admin stat grids). */
    compact?: boolean;
    className?: string;
}

export function StatCard({ icon: Icon, label, value: rawValue, subtext, trend, tone, delay = 0, compact = false, wrapSubtext, unit, className, style, inline: _inline, valueFirst: _valueFirst, ...props }: StatCardProps) {
    // A plain string or number rolls digit by digit when it changes; a node is the host's own rendering.
    const value = typeof rawValue === "string" || typeof rawValue === "number" ? <MotionNumber value={rawValue} /> : rawValue;
    const up = (trend?.direction ?? (trend?.positive ? "up" : "down")) === "up";
    return (
        <div {...props} className={cn("stat-card min-w-0 animate-enter", compact ? "p-3" : "p-4", className)} style={delay ? { animationDelay: `${delay}ms`, ...style } : style}>
            <div className="yunui-stat-toprow mb-1.5 flex min-w-0 items-center gap-1.5">
                {Icon && <Icon size={14} aria-hidden className="shrink-0 text-muted-foreground" />}
                <div className="text-label min-w-0 break-words">{label}</div>
                {trend && (
                    <div
                        className={cn(
                            "ml-auto flex shrink-0 items-center gap-1 text-xs font-medium tabular-nums",
                            trend.neutral ? "text-muted-foreground" : trend.positive ? "text-success" : "text-error",
                        )}
                    >
                        {up ? <ArrowUpRight size={14} aria-hidden /> : <ArrowDownRight size={14} aria-hidden />}
                        {trend.label ?? `${Math.abs(trend.value).toFixed(1)}%`}
                    </div>
                )}
            </div>
            <div className={cn("yunui-stat-value min-w-0 break-words text-2xl font-semibold tabular-nums tracking-tight", tone && TONES[tone])}>
                {value}
                {unit != null && unit !== false && <span className="ms-1 text-sm font-normal tracking-normal text-muted-foreground">{unit}</span>}
            </div>
            {(subtext || wrapSubtext === 2) && <div title={typeof subtext === "string" ? subtext : undefined} data-wrap={wrapSubtext || undefined} className="yunui-stat-sub mt-1 break-words text-xs text-muted-foreground">{subtext}</div>}
        </div>
    );
}
