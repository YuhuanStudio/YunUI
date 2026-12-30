"use client";

import { createContext, useContext, useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { watchSizes } from "../lib/quiet-resize";
import { WidthRatchet } from "./hug-core";

/** Inside another HugWidth a box is plain: the outer one holds the room for both. */
const Hugged = createContext(false);

export interface HugWidthProps {
    children: ReactNode;
    /** How long the content must stay narrower before the box gives room back (ms). @defaultValue 6000 */
    holdMs?: number;
    /** Where the content sits inside room the box holds: a number is "right", so its digits stay put. */
    align?: "right";
    className?: string;
}

/**
 * A box that hugs its content and keeps its width steady while the content changes. It is as wide as
 * the widest content of the last `holdMs`: it grows at once when a digit or a word needs room and gives
 * the room back only after the content stayed narrower for the whole hold, so a settled reading has no
 * dead space and a flickering one does not resize per sample. The width is never animated. Use it for
 * one number (see `LiveNumber`, `HeldText`); around a whole sentence it would hold the whole sentence's
 * room. Nested inside another `HugWidth` it is a plain box (two observers would resize each other).
 */
export function HugWidth({ children, holdMs = 6000, align, className }: HugWidthProps) {
    const nested = useContext(Hugged);
    const outer = useRef<HTMLSpanElement>(null);
    const inner = useRef<HTMLSpanElement>(null);
    useLayoutEffect(() => {
        const box = outer.current;
        const content = inner.current;
        if (nested || !box || !content || typeof ResizeObserver === "undefined") return;
        const ratchet = new WidthRatchet(holdMs, 0.5, 1.5);
        let timer: ReturnType<typeof setTimeout> | null = null;
        const apply = (w: number) => {
            box.style.width = `${w}px`;
        };
        const arm = (now: number) => {
            if (timer != null) clearTimeout(timer);
            timer = null;
            const due = ratchet.dueIn(now);
            if (due != null)
                timer = setTimeout(() => {
                    const t = performance.now();
                    apply(ratchet.settle(t));
                    arm(t);
                }, due + 5);
        };
        // The observer's first report comes before the first paint, after every box on the page has mounted, and hands
        // over the size: nothing is read here, where one read and one write a box laid the page out once for each.
        const unwatch = watchSizes([content], (entries) => {
            const now = performance.now();
            const size = entries[entries.length - 1]?.borderBoxSize?.[0]?.inlineSize ?? content.getBoundingClientRect().width;
            apply(ratchet.observe(Math.ceil(size * 4) / 4, now));
            arm(now);
        });
        return () => {
            unwatch();
            if (timer != null) clearTimeout(timer);
        };
    }, [holdMs, nested]);
    return (
        <span ref={outer} data-yunui="hug-width" className={cn("inline-block overflow-x-clip", align === "right" && "text-right", className)}>
            <span ref={inner} data-hug-natural="" className="inline-block whitespace-nowrap">
                <Hugged.Provider value={true}>{children}</Hugged.Provider>
            </span>
        </span>
    );
}
