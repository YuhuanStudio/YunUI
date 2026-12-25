"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "../lib/cn";

export interface MotionNumberProps {
    /** A number, or an already formatted string (digits roll, other characters stay put). */
    value: number | string;
    /** Decimal places (fixed). Default 0. */
    decimals?: number;
    prefix?: string;
    suffix?: string;
    /** Custom formatter; wins over `decimals`. Digits in its output roll, other characters pop in. */
    format?: (value: number) => string;
    /** Group thousands with the locale separator. Default false. */
    grouping?: boolean;
    locale?: string;
    className?: string;
}

/** The width it is laid out at. The rectangle on the screen is smaller while a dialog around it scales in, and the last
 * character was cut off for good. */
const layoutWidth = (el: HTMLElement) => parseFloat(getComputedStyle(el).width) || el.offsetWidth;

/** Boxes waiting for their new width: box to its content, and whether this is its first one. */
const pending = new Map<HTMLElement, { inner: HTMLElement; first: boolean }>();

/**
 * Every number that changed in one commit, measured in one pass: read all, then write all. One by one, each read
 * forced a layout because the number before it had just written its width. A microtask still runs before paint.
 */
function fit(outer: HTMLElement, inner: HTMLElement, first: boolean) {
    if (!pending.size)
        queueMicrotask(() => {
            const all = [...pending].map(([box, p]) => ({ box, first: p.first, width: layoutWidth(p.inner) }));
            pending.clear();
            // the first width is set without a transition; one style flush for the lot, then the transition comes back
            for (const n of all) {
                if (n.first) n.box.style.transition = "none";
                n.box.style.width = `${n.width}px`;
            }
            const fresh = all.filter((n) => n.first);
            if (!fresh.length) return;
            void fresh[0].box.offsetWidth;
            for (const n of fresh) n.box.style.transition = "";
        });
    pending.set(outer, { inner, first: first || (pending.get(outer)?.first ?? false) });
}

const formatters = new Map<string, Intl.NumberFormat>();
function formatter(locale: string | undefined, decimals: number) {
    const key = `${locale}/${decimals}`;
    let f = formatters.get(key);
    if (!f) formatters.set(key, (f = new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })));
    return f;
}

function Digit({ digit }: { digit: number }) {
    const [rolling, setRolling] = useState(false);
    const first = useRef(true);
    useEffect(() => {
        if (first.current) {
            first.current = false;
            return;
        }
        setRolling(true);
        const id = window.setTimeout(() => setRolling(false), 280);
        return () => window.clearTimeout(id);
    }, [digit]);
    return (
        <span className="yunui-mn-col" aria-hidden="true">
            <span className="yunui-mn-strip" data-rolling={rolling} style={{ ["--mn-digit" as string]: digit }} />
        </span>
    );
}

/**
 * A number whose changing digits roll vertically (with a short blur), in tabular figures; the box
 * width animates when the digit count changes. The first paint is static (no entrance), and under
 * reduced motion a change is an instant swap. Use it for metrics that change discretely (counters,
 * totals). Readings that tick continuously at 1-4 Hz should glide with a tween instead.
 * The only text in the DOM is the formatted string (visually hidden); the digit strips and the other
 * characters are drawn with CSS content, so `textContent` and screen readers see the value once.
 */
export function MotionNumber({ value, decimals = 0, prefix = "", suffix = "", format, grouping = false, locale, className }: MotionNumberProps) {
    const text =
        prefix +
        (typeof value === "string"
            ? value
            : format
              ? format(value)
              : grouping
                ? formatter(locale, decimals).format(value)
                : value.toFixed(decimals)) +
        suffix;
    const chars = Array.from(text);
    const outer = useRef<HTMLSpanElement>(null);
    const inner = useRef<HTMLSpanElement>(null);
    const mounted = useRef(false);

    // Animate the box width between renders; the first render sets it without a transition.
    useLayoutEffect(() => {
        const o = outer.current;
        const i = inner.current;
        if (!o || !i) return;
        fit(o, i, !mounted.current);
        mounted.current = true;
    }, [text]);

    // Keys count from the right so the units column stays the same element when a digit is added.
    return (
        <span ref={outer} className={cn("yunui-mn", className)} data-yunui="motion-number" style={{ overflow: "hidden" }}>
            <span className="sr-only">{text}</span>
            <span ref={inner} className="inline-flex" aria-hidden="true">
                {chars.map((ch, idx) => {
                    const fromRight = chars.length - idx;
                    return ch >= "0" && ch <= "9" ? (
                        <Digit key={`d${fromRight}`} digit={Number(ch)} />
                    ) : (
                        <span key={`c${fromRight}`} className="yunui-mn-glyph" data-c={ch} />
                    );
                })}
            </span>
        </span>
    );
}
