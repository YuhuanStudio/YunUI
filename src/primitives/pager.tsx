"use client";

import { Children, useEffect, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { cn } from "../lib/cn";
import { useClientWidth, useOffScreen } from "../lib/hooks";
import { mergeLabels } from "../lib/merge-labels";
import { prefersReducedMotion, useIsomorphicLayoutEffect } from "../lib/motion-env";
import { mirrorKey } from "../lib/roving";
import { IconAction } from "./parts";

export interface PagerLabels {
    previous: string;
    next: string;
    /** The count beside the arrows, and each page's name. */
    position: (page: number, count: number) => string;
    pause: string;
    play: string;
    /** What the whole thing is, to a screen reader. */
    carousel: string;
    /** What one page is, to a screen reader. */
    slide: string;
}

const LABELS: PagerLabels = {
    previous: "Previous",
    next: "Next",
    position: (page, count) => `${page} of ${count}`,
    pause: "Stop rotating",
    play: "Start rotating",
    carousel: "carousel",
    slide: "slide",
};

export interface PagerProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "onChange"> {
    /** One page each. */
    children: ReactNode;
    /** The words at the start of the header. */
    title?: ReactNode;
    /** The pager's name to a screen reader; needed when `title` is not a string. */
    ariaLabel?: string;
    /** The page shown, from 0. Leave it out and the pager keeps its own. */
    page?: number;
    defaultPage?: number;
    onPageChange?: (page: number) => void;
    /** Next from the last page goes to the first. Always so while it rotates. */
    loop?: boolean;
    /**
     * Turns the page by itself every so many milliseconds. Off unless given. It waits while the pointer or the focus
     * is on the pager, while the pager is out of sight and under reduced motion, and there is a button to stop it.
     */
    autoPlay?: number;
    labels?: Partial<PagerLabels>;
}

const INPUTS = "input, textarea, select, [contenteditable]:not([contenteditable=false]), [role=slider], [role=tab], [role=radio], [role=grid], [role=application], [data-pager-keys=none]";

/**
 * One page at a time with previous and next: swipe or scroll sideways, arrow keys, Home and End. The pages sit in a
 * scroll-snapping strip, so a swipe is the browser's own and draws nothing until another page has arrived. A page is
 * built when it is first next to the one shown, and kept.
 */
export function Pager({ children, title, ariaLabel, page, defaultPage = 0, onPageChange, loop = false, autoPlay, labels, className, onKeyDown, ...props }: PagerProps) {
    const text = mergeLabels(LABELS, labels);
    const pages = Children.toArray(children);
    const count = pages.length;
    const [own, setOwn] = useState(defaultPage);
    const at = Math.max(0, Math.min(count - 1, page ?? own));
    const strip = useRef<HTMLDivElement>(null);
    const width = useClientWidth(strip);
    const seen = useRef(new Set<number>());
    for (const near of [at - 1, at, at + 1]) seen.current.add(near);

    // Where a move made by a button or a key is heading: the scrolling on the way there reports nothing.
    const heading = useRef<number | null>(null);
    const placed = useRef<{ at: number; width: number } | null>(null);

    const go = (next: number) => {
        if (next === at || next < 0 || next >= count) return;
        if (page === undefined) setOwn(next);
        onPageChange?.(next);
    };
    const step = (by: 1 | -1) => go(loop || autoPlay ? (at + by + count) % count : at + by);

    useIsomorphicLayoutEffect(() => {
        const el = strip.current;
        if (!el) return;
        const before = placed.current;
        placed.current = { at, width: el.clientWidth };
        const left = at * el.clientWidth * (getComputedStyle(el).direction === "rtl" ? -1 : 1);
        // A swipe that brought us here is already in place.
        if (Math.abs(el.scrollLeft - left) < 2) return;
        const smooth = before !== null && before.width === el.clientWidth && Math.abs(before.at - at) === 1 && !prefersReducedMotion();
        heading.current = smooth ? at : null;
        if (el.scrollTo) el.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
        else el.scrollLeft = left;
    }, [at, width, count]);

    const onScroll = () => {
        const el = strip.current;
        if (!el || !el.clientWidth) return;
        const exact = Math.abs(el.scrollLeft) / el.clientWidth;
        const near = Math.round(exact);
        if (heading.current !== null) {
            if (Math.abs(exact - heading.current) < 0.01) heading.current = null;
            return;
        }
        // Only a page that has arrived: a slow drag across the middle does not flicker between two.
        if (Math.abs(exact - near) < 0.05) go(near);
    };
    const byHand = () => { heading.current = null; };

    const onKey = (event: KeyboardEvent<HTMLElement>) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || (event.target as HTMLElement).closest(INPUTS)) return;
        const key = mirrorKey(event.key, getComputedStyle(event.currentTarget).direction);
        if (key === "ArrowLeft") step(-1);
        else if (key === "ArrowRight") step(1);
        else if (key === "Home") go(0);
        else if (key === "End") go(count - 1);
        else return;
        event.preventDefault();
    };

    const root = useRef<HTMLElement>(null);
    const [stopped, setStopped] = useState(false);
    const [held, setHeld] = useState({ pointer: false, focus: false });
    const rotates = Boolean(autoPlay) && count > 1;
    const away = useOffScreen(root, rotates);
    const running = rotates && !stopped && !held.pointer && !held.focus && !away;
    const turn = useRef(step);
    turn.current = step;
    useEffect(() => {
        if (!running || prefersReducedMotion()) return;
        const timer = setInterval(() => { if (!document.hidden) turn.current(1); }, autoPlay);
        return () => clearInterval(timer);
        // a turn by hand starts the wait again
    }, [running, autoPlay, at]);

    const looping = loop || rotates;
    const arrow = (by: 1 | -1) => {
        const off = !looping && (by < 0 ? at === 0 : at === count - 1);
        return (
            // aria-disabled, not disabled: a button that stops being one under the finger must not drop the focus
            <IconAction size="md" label={by < 0 ? text.previous : text.next} aria-disabled={off || undefined} className={cn("hit-area rtl:-scale-x-100", off && "opacity-40 hover:bg-transparent hover:text-muted-foreground")} onClick={() => step(by)}>
                {by < 0 ? <ChevronLeft aria-hidden /> : <ChevronRight aria-hidden />}
            </IconAction>
        );
    };

    return (
        <section
            ref={root}
            aria-roledescription={text.carousel}
            aria-label={ariaLabel ?? (typeof title === "string" ? title : text.carousel)}
            className={cn("flex min-w-0 flex-col gap-2", className)}
            {...props}
            onKeyDown={onKey}
            onPointerEnter={(event) => { props.onPointerEnter?.(event); if (event.pointerType !== "touch") setHeld((h) => ({ ...h, pointer: true })); }}
            onPointerLeave={(event) => { props.onPointerLeave?.(event); setHeld((h) => ({ ...h, pointer: false })); }}
            onFocus={(event) => { props.onFocus?.(event); setHeld((h) => (h.focus ? h : { ...h, focus: true })); }}
            onBlur={(event) => { props.onBlur?.(event); if (!event.currentTarget.contains(event.relatedTarget)) setHeld((h) => ({ ...h, focus: false })); }}
        >
            <div className="flex min-h-7 items-center gap-2">
                <div className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">{title}</div>
                {count > 1 ? (
                    <div className="flex shrink-0 items-center gap-0.5">
                        {rotates ? (
                            <IconAction size="md" label={stopped ? text.play : text.pause} className="hit-area" onClick={() => setStopped(!stopped)}>
                                {stopped ? <Play aria-hidden /> : <Pause aria-hidden />}
                            </IconAction>
                        ) : null}
                        {arrow(-1)}
                        <span dir="auto" aria-live={running ? "off" : "polite"} aria-atomic className="min-w-[3.5rem] text-center text-xs tabular-nums text-muted-foreground">{text.position(at + 1, count)}</span>
                        {arrow(1)}
                    </div>
                ) : null}
            </div>
            <div
                ref={strip}
                tabIndex={count > 1 ? 0 : undefined}
                onScroll={onScroll}
                onPointerDown={byHand}
                onTouchStart={byHand}
                onWheel={byHand}
                className="flex min-w-0 snap-x snap-mandatory items-stretch overflow-x-auto overscroll-x-contain rounded-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-ring-inset"
            >
                {pages.map((content, index) => (
                    <div
                        key={index}
                        role="group"
                        aria-roledescription={text.slide}
                        aria-label={text.position(index + 1, count)}
                        aria-hidden={index !== at || undefined}
                        inert={index !== at}
                        className="flex w-full min-w-0 shrink-0 snap-start snap-always flex-col"
                    >
                        {seen.current.has(index) ? content : null}
                    </div>
                ))}
            </div>
        </section>
    );
}
