"use client";

import { type ElementType, type ReactNode } from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { cn } from "../lib/cn";
import { MotionNumber } from "../primitives/motion-number";

/**
 * Canonical dashboard stat card — the single source for every metric tile.
 * Structure is the dashboard overview card; `tone` provides semantic color
 * (amber=pending, red=rejected, …); icon/trend/subtext/delay are all optional
 * so compact colored tiles and rich trend cards share one component.
 */
// Tones are semantic, so they resolve through the design tokens rather than the
// raw Tailwind palette — a `red` tile and an `error` Alert are now the same
// colour, and every tone follows the active theme.
//
// The colour-named keys are kept as aliases because they are already part of the
// public API; prefer the semantic names in new code.
const SEMANTIC_TONES = {
    warning: { card: "surface-warning", value: "text-warning" },
    success: { card: "surface-success", value: "text-success" },
    info: { card: "surface-info", value: "text-info" },
    error: { card: "surface-error", value: "text-error" },
    // No `.text-accent` helper exists (unlike the four status tones), so the
    // value colour reads the token directly rather than a dead utility class.
    accent: { card: "border-accent-soft bg-accent-soft", value: "text-(--accent)" },
} as const;

const TONES: Record<string, { card: string; value: string }> = {
    ...SEMANTIC_TONES,
    // Legacy colour-named aliases.
    amber: SEMANTIC_TONES.warning,
    emerald: SEMANTIC_TONES.success,
    blue: SEMANTIC_TONES.info,
    red: SEMANTIC_TONES.error,
    purple: SEMANTIC_TONES.accent,
};

export interface StatCardProps {
    /** Optional leading icon component (e.g. a Lucide icon). */
    icon?: ElementType;
    /** Metric name. */
    label: string;
    /** The metric value (string, number, or node). */
    value: ReactNode;
    /** Optional supporting line under the value. */
    subtext?: ReactNode;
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
    /** Semantic color tint for the card + value (amber/emerald/blue/red/purple). */
    tone?: keyof typeof TONES | string;
    /** Stagger entrance delay in ms. */
    delay?: number;
    /** Compact layout: icon + label on one row, value below (admin insights style). */
    inline?: boolean;
    /** Value-first layout: big number on top, label beneath (analytics / admin stats style). */
    valueFirst?: boolean;
    /** Dense tile: 12px of padding instead of 16 (admin stat grids). */
    compact?: boolean;
    className?: string;
}

export function StatCard({ icon: Icon, label, value: rawValue, subtext, trend, tone, delay = 0, inline = false, valueFirst = false, compact = false, className }: StatCardProps) {
    const toneCfg = tone ? TONES[tone] : undefined;
    const showTopRow = Boolean(Icon || trend);
    // One surface, label, value and note for all four layouts; they differ only in the order.
    const surface = cn("stat-card min-w-0 animate-enter", compact ? "p-3" : "p-4", toneCfg?.card, className);
    const enterStyle = delay ? { animationDelay: `${delay}ms` } : undefined;

    const trendMark = trend && (
        <div
            className={cn(
                "flex shrink-0 items-center gap-1 text-xs font-medium tabular-nums",
                trend.neutral ? "text-muted-foreground" : trend.positive ? "text-success" : "text-error",
            )}
        >
            {(trend.direction ?? (trend.positive ? "up" : "down")) === "up" ? <ArrowUpRight size={14} aria-hidden /> : <ArrowDownRight size={14} aria-hidden />}
            {trend.label ?? `${Math.abs(trend.value).toFixed(1)}%`}
        </div>
    );

    const topRow = showTopRow ? (
        <div className="yunui-stat-toprow mb-3 flex items-start justify-between gap-2">
            {Icon ? (
                <div className="yunui-stat-icon flex size-7 items-center justify-center rounded-lg bg-tile">
                    <Icon size={14} className="text-muted-foreground" />
                </div>
            ) : (
                <span />
            )}
            {trendMark}
        </div>
    ) : null;

    // On a tinted card the muted ink loses contrast against the raised
    // background — measured 4.45:1 on the error tone, just under the 4.5:1 AA
    // floor. Toned cards get a slightly stronger ink; untinted ones are
    // unchanged, so the default look does not move.
    const ink = toneCfg ? "text-soft" : "text-muted-foreground";

    // A plain string or number rolls digit by digit when it changes; a node is the host's own rendering.
    const value = typeof rawValue === "string" || typeof rawValue === "number" ? <MotionNumber value={rawValue} /> : rawValue;
    // `text-label` carries its own ink, so a tinted card has to override it.
    const labelEl = <div className={cn("text-label min-w-0 break-words", toneCfg && "text-soft!")}>{label}</div>;
    const valueEl = <div className={cn("yunui-stat-value min-w-0 break-words text-2xl font-semibold tabular-nums tracking-tight", toneCfg?.value)}>{value}</div>;
    const note = subtext && <div title={typeof subtext === "string" ? subtext : undefined} className={cn("yunui-stat-sub mt-1 text-xs", ink)}>{subtext}</div>;

    // Compact row layout: icon and label share a line, value underneath.
    if (inline) {
        return (
            <div className={surface} style={enterStyle}>
                <div className={cn("mb-1 flex min-w-0 items-center gap-1.5", ink)}>
                    {Icon && <Icon size={14} aria-hidden className="shrink-0" />}
                    {labelEl}
                    {trendMark && <div className="ml-auto">{trendMark}</div>}
                </div>
                {valueEl}
                {note}
            </div>
        );
    }

    return (
        <div className={surface} style={enterStyle}>
            {topRow}
            {valueFirst ? (
                <>
                    {valueEl}
                    <div className="mt-1">{labelEl}</div>
                </>
            ) : (
                <>
                    <div className="mb-1">{labelEl}</div>
                    {valueEl}
                </>
            )}
            {note}
        </div>
    );
}
