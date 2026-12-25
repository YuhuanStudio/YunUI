"use client";

import { type ReactNode } from "react";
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
    /** Bar fill, 0–100. */
    percentage: number;
    /** CSS color for the bar fill. Default: the primary color. */
    color?: string;
    className?: string;
}

export function MetricBar({ icon, label, value, percentage, color, className }: MetricBarProps) {
    return (
        <div className={cn("flex items-center gap-3", className)}>
            {icon !== false && icon}
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1 gap-2">
                    <span title={typeof label === "string" ? label : undefined} className="truncate text-ui font-medium">{label}</span>
                    {value != null && <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{value}</span>}
                </div>
                {/* design-ok: not `Progress` — a share of a whole, and its test reads the sliver width off the progressbar */}
                <div className="h-1.5 bg-selected rounded-full overflow-hidden">
                    <div
                        role="progressbar"
                        // The bar had a visible label beside it and no accessible
                        // name of its own, so a screen reader announced a bare
                        // percentage with nothing to attach it to.
                        aria-label={typeof label === "string" ? label : undefined}
                        aria-valuenow={Math.max(0, Math.min(100, percentage))}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className={cn("yunui-bar-fill h-full rounded-full transition-[width] duration-(--dur-slow) ease-(--ease-standard)", !color && "bg-primary")}
                        // a small but real amount of use still shows as a visible sliver
                        style={{ width: `${percentage > 0 ? Math.max(3, Math.min(100, percentage)) : 0}%`, backgroundColor: color }}
                    />
                </div>
            </div>
        </div>
    );
}
