"use client";

import { forwardRef, useCallback, useEffect, useRef, type HTMLAttributes, type CSSProperties } from "react";
import { cn } from "../lib/cn";
import { useScrollableTabStop } from "../lib/hooks";

// =====================================================
// SCROLL FADE
// Ported in spirit from YunDesign's `YunScrollFade`: a bottom fade that says "this column
// carries on". Two rules come straight from the Swift source:
//  - the depth is a constant in pixels, never a fraction of the height (a cue is a constant;
//    only what it is a cue about varies), and
//  - the fade exists only while there is more content below, so the last row is not
//    permanently faded once the reader reaches the end.
// The mask lives in `styles/yunui.css` as `.scroll-fade[data-more="true"]`.
// =====================================================

/** Default fade depth in CSS pixels. Shallow enough never to cover a whole row (rows are 28px and up). */
export const SCROLL_FADE_DEPTH = 22;

/** True while the scroller can still scroll down. `tolerance` absorbs sub-pixel rounding. */
export function hasMoreBelow(
    metrics: { scrollTop: number; clientHeight: number; scrollHeight: number },
    tolerance = 1
): boolean {
    return metrics.scrollHeight - metrics.scrollTop - metrics.clientHeight > tolerance;
}

export interface ScrollFadeProps extends HTMLAttributes<HTMLDivElement> {
    /** Fade depth in pixels. Default 22; keep it a constant, not a percentage. */
    depth?: number;
    /** `x` scrolls sideways and fades the right edge while more is past it (tables, charts). @defaultValue "y" */
    axis?: "x" | "y";
}

/**
 * A scrolling region that fades its far edge only while more content is past it: the bottom, or with
 * `axis="x"` the right.
 * Give it a bounded height (`max-h-*` or a flex/grid parent); scrollbars are untouched.
 */
export const ScrollFade = forwardRef<HTMLDivElement, ScrollFadeProps>(function ScrollFade(
    { depth = SCROLL_FADE_DEPTH, axis = "y", className, style, onScroll, children, ...rest },
    forwarded
) {
    const innerRef = useRef<HTMLDivElement | null>(null);

    const tabIndex = useScrollableTabStop(innerRef, axis);

    const update = useCallback(() => {
        const el = innerRef.current;
        if (!el) return;
        el.dataset.more = (axis === "x" ? el.scrollWidth - el.scrollLeft - el.clientWidth > 1 : hasMoreBelow(el)) ? "true" : "false";
    }, [axis]);

    const setRef = useCallback(
        (node: HTMLDivElement | null) => {
            innerRef.current = node;
            if (typeof forwarded === "function") forwarded(node);
            else if (forwarded) forwarded.current = node;
        },
        [forwarded]
    );

    useEffect(() => {
        update();
        const el = innerRef.current;
        if (!el || typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(update);
        observer.observe(el);
        // Sideways the content is one wide child, whose size is enough to watch: a live table costs nothing more.
        if (axis === "x" && el.firstElementChild) observer.observe(el.firstElementChild);
        // Content growth changes scrollHeight without resizing the scroller.
        const mutations = axis === "y" && typeof MutationObserver !== "undefined" ? new MutationObserver(update) : null;
        mutations?.observe(el, { childList: true, subtree: true, characterData: true });
        return () => {
            observer.disconnect();
            mutations?.disconnect();
        };
    }, [update, axis]);

    return (
        <div
            ref={setRef}
            data-yunui="scroll-fade"
            data-more="false"
            data-axis={axis}
            tabIndex={tabIndex}
            className={cn("scroll-fade focus-ring-inset", axis === "x" ? "overflow-x-auto" : "overflow-y-auto", className)}
            style={{ "--scroll-fade-depth": `${depth}px`, ...style } as CSSProperties}
            onScroll={(event) => {
                update();
                onScroll?.(event);
            }}
            {...rest}
        >
            {children}
        </div>
    );
});
