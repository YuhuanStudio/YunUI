"use client";

import { type CSSProperties, type ReactNode } from "react";
import { cn } from "../lib/cn";

// =====================================================
// METRIC BAR
// A labelled row with a thin horizontal proportion bar — for "top N" breakdowns
// like spend-by-provider, usage-by-category, or storage-by-bucket. An optional leading
// icon, a label, a right-aligned value, and a colored bar.
// The host supplies the color (and any icon); presentation only.
// =====================================================

export interface MetricBarProps {
    /** Leading icon. The bar carries the colour, so without one nothing leads the row (`false` means the same). */
    icon?: ReactNode | false;
    label: ReactNode;
    /** Right-aligned value (e.g. "120 credits"). */
    value?: ReactNode;
    /**
     * Room kept for the value, so that new digits move nothing: a number is in `ch`, a string is any CSS width.
     * The value stands at its end.
     */
    valueWidth?: number | string;
    /** Bar fill, 0–100. */
    percentage: number;
    /** CSS color for the bar fill. Default: the primary color. */
    color?: string;
    className?: string;
}

export function MetricBar({ icon, label, value, valueWidth, percentage, color, className }: MetricBarProps) {
    // a small but real amount of use still shows as a visible sliver
    const shown = percentage > 0 ? Math.max(3, Math.min(100, percentage)) : 0;
    return (
        <div className={cn("flex items-center gap-3", className)}>
            {icon !== false && icon}
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1 gap-2">
                    <span title={typeof label === "string" ? label : undefined} className="truncate text-ui font-medium">{label}</span>
                    {value != null && (
                        <span className="shrink-0 text-end text-xs tabular-nums text-muted-foreground" style={valueWidth === undefined ? undefined : { minWidth: typeof valueWidth === "number" ? `${valueWidth}ch` : valueWidth }}>{value}</span>
                    )}
                </div>
                {/* design-ok: not `Progress` — a share of a whole, with its own colour and a least sliver */}
                <div className="isolate h-1.5 bg-selected rounded-full overflow-hidden">
                    <div
                        role="progressbar"
                        // The bar had a visible label beside it and no accessible
                        // name of its own, so a screen reader announced a bare
                        // percentage with nothing to attach it to.
                        aria-label={typeof label === "string" ? label : undefined}
                        aria-valuenow={Math.max(0, Math.min(100, percentage))}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        // the whole track, moved back by what is not used: its end stays round and nothing is laid out again
                        className={cn("yunui-bar-fill h-full w-full rounded-full transition-[translate] duration-(--dur-slow) ease-(--ease-standard) motion-reduce:transition-none translate-x-(--bar-back) rtl:-translate-x-(--bar-back)", !color && "bg-primary", !shown && "opacity-0")}
                        style={{ "--bar-back": `${shown - 100}%`, backgroundColor: color } as CSSProperties}
                    />
                </div>
            </div>
        </div>
    );
}
