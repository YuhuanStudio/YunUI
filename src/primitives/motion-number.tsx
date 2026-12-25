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
                ? new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value)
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
        const w = layoutWidth(i);
        if (!mounted.current) {
            o.style.transition = "none";
            o.style.width = `${w}px`;
            void o.offsetWidth;
            o.style.transition = "";
            mounted.current = true;
        } else {
            o.style.width = `${w}px`;
        }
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
