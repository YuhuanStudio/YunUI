"use client";

import { useId, useLayoutEffect, useMemo, useRef } from "react";
import type { SparklineTone } from "../primitives/sparkline";
import { TONE_VAR } from "../primitives/chart-parts";
import { sparkGeometry, slide, type TimedPoint } from "./spark-core";
import { onScreen, reducedMotion, ticker } from "./ticker";

export interface LiveSparklineProps {
    /** Samples with their wall-clock time (epoch ms), oldest first. Fewer than 2 draws nothing. */
    points: readonly TimedPoint[];
    /** The time window drawn (ms). @defaultValue 60000 */
    windowMs?: number;
    width?: number;
    height?: number;
    tone?: SparklineTone;
    /** Fill the area under the line with a vertical gradient. */
    area?: boolean;
    /** Upper bound of the value axis; defaults to the largest value. */
    max?: number;
    /** Accessible name. */
    label: string;
    className?: string;
}

/**
 * A `Sparkline` whose time axis is wall-clock: between samples the whole line slides left by a transform
 * (one shared animation frame, no React render per frame) and a new sample extends it on the right, with
 * no per-sample animation. The line is rebuilt only when a sample arrives. Under reduced motion it does
 * not slide. Tones, stroke and area wash follow `Sparkline`.
 */
export function LiveSparkline({ points, windowMs = 60_000, width = 160, height = 32, tone = "accent", area = false, max, label, className }: LiveSparklineProps) {
    const gid = useId();
    const g = useRef<SVGGElement>(null);
    const newest = points.length ? points[points.length - 1].t : 0;
    const geo = useMemo(
        () => sparkGeometry(points, windowMs, width, height, max),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [newest, points.length, windowMs, width, height, max],
    );
    const pxPerMs = geo?.pxPerMs ?? 0;

    useLayoutEffect(() => {
        if (!geo) return;
        const place = (shift: number) => {
            if (g.current) g.current.style.transform = `translateX(${(width + shift).toFixed(2)}px)`;
        };
        place(0);
        if (reducedMotion()) return;
        // the newest sample is `age` old when it renders; the slide continues from there
        const born = performance.now() - Math.max(0, Date.now() - newest);
        let off: (() => void) | null = null;
        const stop = () => {
            off?.();
            off = null;
        };
        const run = () => {
            off ??= ticker.subscribe((now) => {
                const shift = slide(now - born, pxPerMs);
                place(shift);
                // the last sample has left the window: nothing more to move
                if (-shift > width) stop();
            });
        };
        run();
        const unwatch = g.current?.ownerSVGElement ? onScreen(g.current.ownerSVGElement, (visible) => (visible ? run() : stop())) : undefined;
        return () => {
            stop();
            unwatch?.();
        };
    }, [newest, geo, width, pxPerMs]);

    if (!geo) return null;
    const color = TONE_VAR[tone];
    return (
        <svg role="img" aria-label={label} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className={className} data-yunui="live-sparkline">
            {area && (
                <defs>
                    <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={color} stopOpacity={0.08} />
                        <stop offset="100%" stopColor={color} stopOpacity={0} />
                    </linearGradient>
                </defs>
            )}
            <g ref={g}>
                {area && <path d={geo.area} fill={`url(#${gid})`} stroke="none" />}
                <path d={geo.line} fill="none" stroke={color} strokeWidth={1.25} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                <path key={newest} d={geo.tail} fill="none" stroke={color} strokeWidth={1.25} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </g>
        </svg>
    );
}
