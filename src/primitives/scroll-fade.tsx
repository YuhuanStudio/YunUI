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
}

/**
 * A vertically scrolling region that fades its bottom edge only while more content is below.
 * Give it a bounded height (`max-h-*` or a flex/grid parent); scrollbars are untouched.
 */
export const ScrollFade = forwardRef<HTMLDivElement, ScrollFadeProps>(function ScrollFade(
    { depth = SCROLL_FADE_DEPTH, className, style, onScroll, children, ...rest },
    forwarded
) {
    const innerRef = useRef<HTMLDivElement | null>(null);

    const tabIndex = useScrollableTabStop(innerRef);

    const update = useCallback(() => {
        const el = innerRef.current;
        if (!el) return;
        el.dataset.more = hasMoreBelow(el) ? "true" : "false";
    }, []);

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
        // Content growth changes scrollHeight without resizing the scroller.
        const mutations = typeof MutationObserver !== "undefined" ? new MutationObserver(update) : null;
        mutations?.observe(el, { childList: true, subtree: true, characterData: true });
        return () => {
            observer.disconnect();
            mutations?.disconnect();
        };
    }, [update]);

    return (
        <div
            ref={setRef}
            data-yunui="scroll-fade"
            data-more="false"
            tabIndex={tabIndex}
            className={cn("scroll-fade overflow-y-auto focus-ring-inset", className)}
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
