"use client";

import { useLayoutEffect, useRef } from "react";
import { cn } from "../lib/cn";
import { BarModel } from "./bar-core";
import { reducedMotion, ticker } from "./ticker";
import type { SegmentTone } from "../primitives/segmented-bar";

/** Same semantic roles as `SegmentedBar`. */
const TONE_VAR: Record<SegmentTone, string> = {
    accent: "var(--color-accent)",
    success: "var(--success)",
    warning: "var(--warning)",
    error: "var(--error)",
    info: "var(--info)",
    neutral: "var(--color-muted-foreground)",
};

export interface LiveBarFixedSegment {
    /** Share of the whole, 0..1. */
    fraction: number;
    tone?: SegmentTone;
    /** Shown in the tooltip. */
    label?: string;
}

export interface LiveBarProps {
    /** Segments drawn as given, before the live one (a cache hit before the computed part). */
    fixed?: LiveBarFixedSegment[];
    /** The moving segment's share of the whole, 0..1; it eases toward each new value and never passes it. */
    live: number;
    tone?: SegmentTone;
    /** A new key (another request) lowers the bar at once. */
    resetKey?: string | number | null;
    /** Accessible name. */
    label: string;
    /** What the moving segment is ("computed so far"); shown in the tooltip. */
    liveLabel?: string;
    /** Spoken value ("2,500 of 4,000 tokens"). */
    valueText?: string;
    /** Bar thickness in px (same as `SegmentedBar`). @defaultValue 8 */
    height?: number;
    className?: string;
}

/**
 * A `SegmentedBar` for something in progress: fixed segments are drawn as given, the last segment follows
 * `live`, easing toward each real sample (never extrapolating, never past it) on one shared animation
 * frame. Motion is by `transform` only, so frames cost no layout and no React render; under reduced
 * motion each sample is drawn as it is. It is a `progressbar`, with the track, radius and tone tokens of
 * `SegmentedBar`.
 */
export function LiveBar({ fixed = [], live, tone = "accent", resetKey, label, liveLabel, valueText, height = 8, className }: LiveBarProps) {
    const fill = useRef<HTMLSpanElement>(null);
    const model = useRef<BarModel | null>(null);
    const key = useRef(resetKey);
    const off = useRef<(() => void) | null>(null);
    const offset = Math.min(1, fixed.reduce((a, f) => a + Math.max(0, f.fraction), 0));
    const room = Math.max(0, 1 - offset);
    const target = Math.min(room, Math.max(0, live));

    useLayoutEffect(() => {
        const paint = (frac: number) => {
            if (fill.current) fill.current.style.transform = `translateX(${offset * 100}%) scaleX(${frac})`;
        };
        const stop = () => {
            off.current?.();
            off.current = null;
        };
        const now = performance.now();
        if (!model.current) model.current = new BarModel(target, now);
        const m = model.current;
        if (reducedMotion() || key.current !== resetKey) {
            key.current = resetKey;
            stop();
            m.reset(target, now);
            paint(target);
            return;
        }
        m.push(target, now);
        paint(m.frame(now));
        if (!off.current)
            off.current = ticker.subscribe((t) => {
                paint(Math.min(room, m.frame(t)));
                if (m.settled) stop();
            });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [target, offset, resetKey]);
    useLayoutEffect(
        () => () => {
            off.current?.();
            off.current = null;
        },
        [],
    );

    const filled = Math.round((offset + target) * 100);
    const tip = fixed
        .filter((f) => f.label && f.fraction > 0)
        .map((f) => f.label)
        .concat(liveLabel && target > 0 ? [liveLabel] : [])
        .join(" · ");
    let at = 0;
    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={filled}
            aria-valuetext={valueText}
            title={tip || valueText}
            data-yunui="live-bar"
            className={cn("relative w-full overflow-hidden rounded-full bg-muted", className)}
            style={{ height }}
        >
            {fixed.map((f, i) => {
                const w = Math.min(1 - at, Math.max(0, f.fraction));
                const left = at;
                at += w;
                return w > 0 ? (
                    <span
                        key={i}
                        data-tone={f.tone ?? "neutral"}
                        className="absolute inset-y-0 left-0 w-full origin-left"
                        style={{ backgroundColor: TONE_VAR[f.tone ?? "neutral"], transform: `translateX(${left * 100}%) scaleX(${w})` }}
                    />
                ) : null;
            })}
            <span
                ref={fill}
                data-tone={tone}
                className="absolute inset-y-0 left-0 w-full origin-left will-change-transform"
                style={{ backgroundColor: TONE_VAR[tone], transform: "scaleX(0)" }}
            />
        </div>
    );
}
