"use client";

import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { onScreen, ticker } from "../live/ticker";
import { cn } from "../lib/cn";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";

// =====================================================
// WAVEFORM
// A sound drawn as bars, in one path: two hundred bars are two hundred strokes, not two hundred elements. The played
// part is the same path again, clipped, so a moving playhead redraws nothing. Time runs left to right in every
// language, as on every player.
// =====================================================

export interface WaveformProps {
    /** Loudness 0..1 along the sound, any number of them (`audioPeaks` makes them from a file). */
    peaks?: readonly number[];
    /** How much has played, 0..1. */
    progress?: number;
    /** With it the drawing is a slider: click, drag and the arrow keys. */
    onSeek?: (fraction: number) => void;
    /**
     * Draw levels as they happen instead: a recording `MediaStream`, or a function asked for the level (0..1) about
     * twenty times a second. New bars come in at the right. The host owns the stream and stops it.
     */
    live?: MediaStream | (() => number) | null;
    /** Accessible name. @defaultValue "Seek", or "Recording level" while `live` */
    label?: string;
    /** Spoken for a position, e.g. a time. @defaultValue the percentage */
    valueText?: (fraction: number) => string;
    /** One arrow key's step, as a fraction. @defaultValue 0.05 */
    step?: number;
    className?: string;
}

const BAR = 2;
const GAP = 2;
const HEIGHT = 32;
/** The played part and the handle follow the accent, as a slider's fill does. */
const INK = "text-[var(--fill-ink,var(--text-primary))]";

/** The bars as one path, `count` of them over `peaks`, each at least a dot. */
function barPath(peaks: readonly number[], count: number, offset = 0): string {
    let d = "";
    for (let i = 0; i < count; i += 1) {
        const from = Math.floor((i * peaks.length) / count);
        const to = Math.max(from + 1, Math.floor(((i + 1) * peaks.length) / count));
        let peak = 0;
        for (let at = from; at < to; at += 1) peak = Math.max(peak, peaks[at] ?? 0);
        const half = Math.max(0.01, (Math.min(1, peak) * (HEIGHT - 4)) / 2);
        d += `M${offset + i * (BAR + GAP) + BAR / 2} ${(HEIGHT / 2 - half).toFixed(2)}v${(2 * half).toFixed(2)}`;
    }
    return d;
}

/** How loud a stream is right now, for `live`. */
function meter(stream: MediaStream): { read: () => number; stop: () => void } {
    if (typeof AudioContext === "undefined") return { read: () => 0, stop: () => {} };
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    context.createMediaStreamSource(stream).connect(analyser);
    const samples = new Uint8Array(analyser.fftSize);
    return {
        read: () => {
            // a context made without a press starts suspended
            if (context.state === "suspended") void context.resume();
            analyser.getByteTimeDomainData(samples);
            let sum = 0;
            for (const sample of samples) sum += ((sample - 128) / 128) ** 2;
            // speech sits low in the range: the root makes it visible without clipping a shout
            return Math.min(1, Math.sqrt(Math.sqrt(sum / samples.length)) * 1.4 - 0.1);
        },
        stop: () => void context.close(),
    };
}

export function Waveform({ peaks, progress = 0, onSeek, live, label, valueText, step = 0.05, className }: WaveformProps) {
    const box = useRef<HTMLDivElement>(null);
    const rest = useRef<SVGPathElement>(null);
    const played = useRef<SVGPathElement>(null);
    const width = useRef(0);
    const source = useRef(peaks);
    source.current = peaks;
    const recording = !!live;
    const seeks = !recording && !!onSeek;

    const draw = useRef(() => {});
    draw.current = () => {
        const count = Math.max(0, Math.floor((width.current + GAP) / (BAR + GAP)));
        // with nothing to draw yet, the line of silence: a field waiting, not a hole
        const d = count ? barPath(source.current?.length ? source.current : [0], count) : "";
        rest.current?.setAttribute("d", d);
        played.current?.setAttribute("d", d);
    };

    // the drawing is in real pixels, so that round ends stay round: the width is followed and the path written again
    useIsomorphicLayoutEffect(() => {
        const el = box.current;
        if (!el) return;
        const measure = () => {
            width.current = el.clientWidth;
            if (!recording) draw.current();
        };
        measure();
        if (typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        return () => observer.disconnect();
    }, [recording]);
    useIsomorphicLayoutEffect(() => {
        if (!recording) draw.current();
    }, [peaks, recording]);

    const level = useRef(live);
    level.current = live;
    const stream = typeof live === "function" ? null : live;
    useEffect(() => {
        if (!recording) return;
        const metered = stream ? meter(stream) : null;
        const levels: number[] = [];
        let last = -Infinity;
        let seen = true;
        const unwatch = onScreen(box.current!, (now) => { seen = now; });
        const unsubscribe = ticker.subscribe((now) => {
            if (now - last < 50) return;
            last = now;
            const count = Math.max(1, Math.floor((width.current + GAP) / (BAR + GAP)));
            levels.push(metered ? metered.read() : (level.current as () => number)());
            if (levels.length > count) levels.splice(0, levels.length - count);
            if (seen) rest.current?.setAttribute("d", barPath(levels, levels.length, (count - levels.length) * (BAR + GAP)));
        });
        played.current?.setAttribute("d", "");
        return () => {
            unsubscribe();
            unwatch();
            metered?.stop();
        };
    }, [recording, stream]);

    const at = Math.min(1, Math.max(0, progress || 0));
    const seekTo = (fraction: number) => onSeek?.(Math.min(1, Math.max(0, fraction)));
    const point = (event: PointerEvent) => {
        const bounds = box.current!.getBoundingClientRect();
        if (bounds.width) seekTo((event.clientX - bounds.left) / bounds.width);
    };
    const onKeyDown = (event: KeyboardEvent) => {
        const to = {
            ArrowRight: at + step, ArrowUp: at + step, ArrowLeft: at - step, ArrowDown: at - step,
            PageUp: at + 0.2, PageDown: at - 0.2, Home: 0, End: 1,
        }[event.key];
        if (to === undefined) return;
        event.preventDefault();
        seekTo(to);
    };

    return (
        <div
            ref={box}
            data-yunui="waveform"
            dir="ltr"
            role={seeks ? "slider" : "img"}
            tabIndex={seeks ? 0 : undefined}
            aria-label={label ?? (recording ? "Recording level" : "Seek")}
            aria-valuemin={seeks ? 0 : undefined}
            aria-valuemax={seeks ? 100 : undefined}
            aria-valuenow={seeks ? Math.round(at * 100) : undefined}
            aria-valuetext={seeks ? valueText?.(at) : undefined}
            onKeyDown={seeks ? onKeyDown : undefined}
            onPointerDown={seeks ? (event) => {
                if (event.button !== 0) return;
                event.currentTarget.setPointerCapture?.(event.pointerId);
                point(event);
            } : undefined}
            onPointerMove={seeks ? (event) => { if (event.currentTarget.hasPointerCapture?.(event.pointerId)) point(event); } : undefined}
            // a finger moving up or down still scrolls the page
            className={cn("relative h-8 min-w-0 rounded-md", seeks && "cursor-pointer touch-pan-y focus-ring", className)}
        >
            {/* no viewBox: a unit is a pixel, and the bars stand on the middle line */}
            {(["rest", "played"] as const).map((part) => (
                <svg
                    key={part}
                    aria-hidden="true"
                    className={cn("absolute inset-x-0 top-1/2 h-8 w-full -translate-y-1/2", part === "rest" && !recording ? "text-faint" : INK)}
                    style={part === "played" ? { clipPath: `inset(0 ${(1 - at) * 100}% 0 0)` } : undefined}
                >
                    <path ref={part === "rest" ? rest : played} stroke="currentColor" strokeWidth={BAR} strokeLinecap="round" fill="none" />
                </svg>
            ))}
            {/* the handle: where it is, and what a finger takes hold of. A ring of the card keeps it clear of the bars */}
            {seeks && <span aria-hidden data-yunui="waveform-handle" className={cn("pointer-events-none absolute -inset-y-0.5 w-1 rounded-full bg-current ring-2 ring-card", INK)} style={{ left: `calc(${at} * (100% - 4px))` }} />}
        </div>
    );
}
