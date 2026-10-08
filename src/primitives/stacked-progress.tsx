"use client";

import { cn } from "../lib/cn";

// =====================================================
// STACKED PROGRESS
// One thin bar of several consecutive segments against a known total, for work that has two kinds of
// done: the part that was already there (a cache hit) and the part computed so far. The segments sit
// left to right in the order given, never overlap, and the rest stays an empty track, so the bar does
// not start part-way along: the cached prefix is its own colour, then the computed part fills in.
// =====================================================

export type StackedProgressTone = "accent" | "info" | "success" | "warning" | "error" | "neutral";

const TONE: Record<StackedProgressTone, string> = {
    accent: "var(--color-accent, var(--text-primary))",
    info: "var(--info)",
    success: "var(--success)",
    warning: "var(--warning)",
    error: "var(--error)",
    neutral: "var(--color-muted-foreground)",
};

export interface StackedProgressSegment {
    /** Size in the same unit as `total` (tokens, bytes). Negative or non-finite counts as 0. */
    value: number;
    tone: StackedProgressTone;
    /** What this segment is ("Cache hit"); shown in the tooltip. */
    label?: string;
}

export interface StackedProgressProps {
    segments: readonly StackedProgressSegment[];
    /** The whole: the bar is full when the segments add up to it. */
    total: number;
    /** Accessible name. */
    label: string;
    /** Human reading for assistive tech and the tooltip ("12,000 of 48,000 tokens"). */
    valueText?: string;
    height?: number;
    className?: string;
}

const clamp01 = (n: number) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);

/** Each segment's width as a fraction of the total; their sum never passes 1. */
export function stackedFractions(segments: readonly { value: number }[], total: number): number[] {
    if (!(total > 0)) return segments.map(() => 0);
    let left = 1;
    return segments.map((s) => {
        const f = Math.min(left, clamp01(s.value / total));
        left -= f;
        return f;
    });
}

export function StackedProgress({ segments, total, label, valueText, height = 4, className }: StackedProgressProps) {
    const fractions = stackedFractions(segments, total);
    const filled = fractions.reduce((a, b) => a + b, 0);
    const tip = segments
        .filter((s, i) => s.label && fractions[i] > 0)
        .map((s) => s.label)
        .join(" · ");
    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(filled * 100)}
            aria-valuetext={valueText}
            title={tip || valueText}
            data-yunui="stacked-progress"
            className={cn("flex w-full overflow-hidden rounded-full bg-(--bg-elevated)", className)}
            style={{ height }}
        >
            {segments.map((s, i) =>
                fractions[i] > 0 ? (
                    <span
                        key={i}
                        data-tone={s.tone}
                        className="h-full"
                        style={{ width: `${fractions[i] * 100}%`, backgroundColor: TONE[s.tone] }}
                    />
                ) : null
            )}
        </div>
    );
}
