"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";

/**
 * One element that slides between the items of a group (nav, tabs, segmented control)
 * instead of each item toggling its own background.
 *
 * Render `<span ref={pillRef} className="yunui-slider-pill" aria-hidden />` as the first child of the
 * `position: relative` container that `containerRef` points at. The hook finds the active item with
 * `selector`, writes its box into CSS variables (`--pill-x/y/w/h`, `--pill-o`) and the stylesheet
 * animates transform + size with the motion tokens. The first placement and any container resize
 * are instant (`data-ready="false"`), so nothing slides in from 0,0 on mount.
 * Only transform / size / opacity change; no React state, so no re-render per move.
 */
export function useSlidingPill<C extends HTMLElement = HTMLElement, P extends HTMLElement = HTMLElement>(
    selector: string,
    deps: readonly unknown[],
): { containerRef: RefObject<C | null>; pillRef: RefObject<P | null> } {
    const containerRef = useRef<C | null>(null);
    const pillRef = useRef<P | null>(null);
    const placed = useRef(false);

    useLayoutEffect(() => {
        const container = containerRef.current;
        const pill = pillRef.current;
        if (!container || !pill) return;
        const place = (animate: boolean) => {
            const el = container.querySelector<HTMLElement>(selector);
            if (!el) {
                pill.style.setProperty("--pill-o", "0");
                return;
            }
            if (!animate || !placed.current) pill.dataset.ready = "false";
            pill.style.setProperty("--pill-x", `${el.offsetLeft}px`);
            pill.style.setProperty("--pill-y", `${el.offsetTop}px`);
            pill.style.setProperty("--pill-w", `${el.offsetWidth}px`);
            pill.style.setProperty("--pill-h", `${el.offsetHeight}px`);
            pill.style.setProperty("--pill-o", "1");
            if (pill.dataset.ready === "false") {
                // Commit the un-animated placement, then re-arm the transition.
                void pill.offsetWidth;
                requestAnimationFrame(() => {
                    pill.dataset.ready = "true";
                });
            }
            placed.current = true;
        };
        place(true);
        if (typeof ResizeObserver === "undefined") return;
        const ro = new ResizeObserver(() => place(false));
        ro.observe(container);
        return () => ro.disconnect();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selector, ...deps]);

    return { containerRef, pillRef };
}
