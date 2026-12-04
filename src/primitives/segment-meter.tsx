"use client";

import { cn } from "../lib/cn";

// =====================================================
// SEGMENT METER
// Ported in spirit from YunDesign's `YunLevelMeter` (YunAudio): a row of equal
// segments, the top ones reserved for headroom (warning, then danger), with an
// optional peak-hold marker. The bar is one grid of cells that re-renders only
// when a value changes. Colors come from existing YunUI tokens only.
// =====================================================

export type SegmentMeterTone = "accent" | "info" | "success" | "warning" | "error" | "neutral";

/**
 * How a `0..1` value maps to a position on the bar.
 *
 * - `linear` - position equals value. Right for memory, queue depth, fill ratios.
 * - `log` - a straight decibel scale from -60 dB to 0 dB. Overcorrects: a healthy -11 dB
 *   signal lands at 82% and looks like it is about to clip.
 * - `broadcast` - the value is an amplitude; the top 20 dB take half the bar and the 40 dB
 *   below take the other half, as in YunDesign's level meter.
 */
export type SegmentMeterCurve = "linear" | "log" | "broadcast";

const TONE_COLOR: Record<SegmentMeterTone, string> = {
    accent: "var(--color-accent)",
    info: "var(--info)",
    success: "var(--success)",
    warning: "var(--warning)",
    error: "var(--error)",
    neutral: "var(--color-muted-foreground)",
};

function clamp01(value: number): number {
    return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}

/** Maps an amplitude-like value in `0..1` to a bar position in `0..1` along the chosen curve. */
export function meterPosition(value: number, curve: SegmentMeterCurve = "linear"): number {
    const v = clamp01(value);
    if (curve === "linear" || v <= 0) return v;
    const db = Math.max(-60, Math.min(0, 20 * Math.log10(v)));
    if (curve === "log") return (db + 60) / 60;
    return db >= -20 ? 0.5 + 0.5 * ((db + 20) / 20) : 0.5 * ((db + 60) / 40);
}

export type SegmentBand = "tone" | "warning" | "danger";

/**
 * The band a segment belongs to. A segment is in a headroom band when its upper edge is past the
 * threshold, so the defaults (0.9, 0.96) on 24 segments give segments 21 and 22 warning and 23 danger,
 * the same split as YunDesign. Pass `warnAt`/`dangerAt` as `null` to turn a band off.
 */
export function segmentBand(
    index: number,
    segments: number,
    warnAt: number | null,
    dangerAt: number | null
): SegmentBand {
    const upper = (index + 1) / segments;
    if (dangerAt !== null && upper > dangerAt) return "danger";
    if (warnAt !== null && upper > warnAt) return "warning";
    return "tone";
}

export interface SegmentMeterProps {
    /** Current value, `0..1` (clamped). Mapped through `curve`. */
    value: number;
    /** Peak-hold value, `0..1`. Drawn as the lit color at 45% opacity on the segment it reaches, when that segment is not lit. */
    hold?: number;
    /** Number of segments. Default 24. */
    segments?: number;
    /** Value to position mapping. Default `linear`; `broadcast` is for audio amplitude only. */
    curve?: SegmentMeterCurve;
    /** Bar position above which segments use the warning hue. Default 0.9; `null` disables. */
    warnAt?: number | null;
    /** Bar position above which segments use the danger hue. Default 0.96; `null` disables. */
    dangerAt?: number | null;
    /** Lit color of the normal band. Default `accent`. */
    tone?: SegmentMeterTone;
    /** Accessible name of the meter. */
    label: string;
    /** Human-readable reading for assistive tech ("18.2 / 64 GB"). Default: a percentage. */
    valueText?: string;
    /** Color of unlit segments. Default `--bg-elevated`; pass a stronger one when the meter sits on an elevated surface. */
    trackColor?: string;
    className?: string;
}

/**
 * Segmented level meter with a warning/danger headroom band and an optional peak-hold marker.
 * Unlit segments use `--bg-elevated`; lit segments use the tone, the top segments `--warning` and `--error`.
 */
export function SegmentMeter({
    value,
    hold = 0,
    segments = 24,
    curve = "linear",
    warnAt = 0.9,
    dangerAt = 0.96,
    tone = "accent",
    label,
    valueText,
    trackColor = "var(--bg-elevated)",
    className,
}: SegmentMeterProps) {
    const count = Math.max(1, Math.floor(segments));
    const position = meterPosition(value, curve);
    const filled = position * count;
    const holdIndex = Math.floor(meterPosition(hold, curve) * count);
    const percent = Math.round(clamp01(value) * 100);
    const cells = [];
    for (let index = 0; index < count; index += 1) {
        const band = segmentBand(index, count, warnAt, dangerAt);
        const color = band === "danger" ? "var(--error)" : band === "warning" ? "var(--warning)" : TONE_COLOR[tone];
        const lit = index < filled;
        const held = !lit && index === holdIndex && holdIndex > 0;
        cells.push(
            <span
                key={index}
                data-lit={lit ? "true" : undefined}
                data-hold={held ? "true" : undefined}
                data-band={band}
                className="h-full rounded-[1.5px]"
                style={{
                    backgroundColor: lit || held ? color : trackColor,
                    opacity: held ? 0.45 : undefined,
                }}
            />
        );
    }
    return (
        <div
            role="meter"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-valuetext={valueText ?? `${percent}%`}
            data-yunui="segment-meter"
            className={cn("grid h-1.5 w-full gap-[2px]", className)}
            style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
        >
            {cells}
        </div>
    );
}
