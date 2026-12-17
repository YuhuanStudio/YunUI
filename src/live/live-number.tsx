"use client";

import { useLayoutEffect, useRef } from "react";
import { cn } from "../lib/cn";
import { HugWidth } from "./hug-width";
import { Readout } from "./readout-core";
import { reducedMotion } from "./ticker";

export interface LiveNumberProps {
    /** The reading; `null` is a reading that went away. */
    value: number | null;
    /** Fraction digits when `format` is not given. @defaultValue 0 */
    digits?: number;
    /** Another request, another phase: when this changes the new value is drawn at once. */
    jumpKey?: string | number | null;
    /** Draw a value as text. Defaults to `toLocaleString(locale)` with `digits` fraction digits. */
    format?: (value: number) => string;
    /** Locale for the default format. */
    locale?: string;
    /** Text for a reading that went away. @defaultValue "—" */
    emptyText?: string;
    /** Minimum time between two drawn values (ms). @defaultValue 240 (about 4 Hz) */
    intervalMs?: number;
    className?: string;
}

/**
 * A live reading drawn with tabular digits so its width does not move (a new digit count moves it by one
 * digit only: it holds its own width, see `HugWidth`), at a pace a person can read: a new sample is drawn
 * at once if the last draw is at least `intervalMs` old, else the newest sample is drawn when that
 * interval ends. It never counts through values that were not reported (no per-frame glide) and never
 * invents a sample. Writes go straight to the DOM, no React render. On `jumpKey` change, under reduced
 * motion, and for a reading that goes away, the new value is shown at once.
 */
export function LiveNumber({ value, digits = 0, jumpKey, format, locale, emptyText = "—", intervalMs, className }: LiveNumberProps) {
    const el = useRef<HTMLSpanElement>(null);
    const readout = useRef(new Readout<number | null>(intervalMs));
    const key = useRef(jumpKey);
    const shown = useRef<number | null | undefined>(undefined);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const draw = (v: number | null) => {
        shown.current = v;
        if (el.current)
            el.current.textContent =
                v == null
                    ? emptyText
                    : format
                      ? format(v)
                      : v.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
    };
    const stop = () => {
        if (timer.current != null) clearTimeout(timer.current);
        timer.current = null;
    };

    useLayoutEffect(() => {
        const now = performance.now();
        if (value == null || reducedMotion() || key.current !== jumpKey || value === shown.current) {
            key.current = jumpKey;
            stop();
            draw(readout.current.jump(value, now));
            return;
        }
        const v = readout.current.offer(value, now);
        if (v != null) {
            stop();
            draw(v);
            return;
        }
        const fire = () => {
            timer.current = null;
            const t = performance.now();
            const next = readout.current.flush(t);
            if (next != null) draw(next);
            else {
                const wait = readout.current.dueIn(t);
                if (wait != null) timer.current = setTimeout(fire, wait);
            }
        };
        if (timer.current == null) timer.current = setTimeout(fire, readout.current.dueIn(now) ?? 0);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value, jumpKey, digits, locale]);
    useLayoutEffect(() => stop, []);

    return (
        <HugWidth align="right" holdMs={8000}>
            <span ref={el} data-yunui="live-number" className={cn("tabular-nums", className)} />
        </HugWidth>
    );
}
