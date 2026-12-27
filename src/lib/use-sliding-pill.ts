"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";

type Box = { x: number; y: number; w: number; h: number } | null;
type Pill = { read: () => Box; write: (box: Box, animate: boolean) => void };

// One ResizeObserver for every pill on the page: it reports them together, so all boxes are read before any is written
// and a page of them costs one layout, not one each.
const pills = new WeakMap<Element, Set<Pill>>();
let observer: ResizeObserver | undefined;
let observerType: typeof ResizeObserver | undefined;

function placeAll(entries: ResizeObserverEntry[]) {
    const jobs = entries.flatMap((entry) => Array.from(pills.get(entry.target) ?? [], (pill) => ({ pill, box: pill.read() })));
    jobs.forEach(({ pill, box }) => pill.write(box, false));
}

function watchSize(element: Element, pill: Pill) {
    if (observerType !== ResizeObserver) {
        observerType = ResizeObserver;
        observer = new ResizeObserver(placeAll);
    }
    let set = pills.get(element);
    if (!set) pills.set(element, (set = new Set()));
    set.add(pill);
    const seen = observer!;
    seen.observe(element);
    return () => {
        set.delete(pill);
        if (!set.size) {
            pills.delete(element);
            seen.unobserve(element);
        }
    };
}

// The transition is armed again one frame after an un-animated placement: one flush and one frame for all of them.
let arming: HTMLElement[] = [];
function arm(pill: HTMLElement) {
    if (!arming.length) {
        requestAnimationFrame(() => {
            const all = arming;
            arming = [];
            // Commit the un-animated placements, then let the transition back.
            void all[0].offsetWidth;
            all.forEach((el) => { el.dataset.ready = "true"; });
        });
    }
    arming.push(pill);
}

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
    /** Attributes that mark the active item, when they change without the owner rendering again (Radix `data-state`). */
    watch?: string,
): { containerRef: RefObject<C | null>; pillRef: RefObject<P | null> } {
    const containerRef = useRef<C | null>(null);
    const pillRef = useRef<P | null>(null);
    const held = useRef<{ container: C; pill: P; selector: string; move: () => void; stop: () => void } | null>(null);

    useLayoutEffect(() => {
        const container = containerRef.current;
        const pill = pillRef.current;
        const was = held.current;
        if (was && was.container === container && was.pill === pill && was.selector === selector) return was.move();
        was?.stop();
        held.current = null;
        if (!container || !pill) return;
        let placed = false;
        const read = (): Box => {
            const el = container.querySelector<HTMLElement>(selector);
            return el ? { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight } : null;
        };
        const write = (box: Box, animate: boolean) => {
            if (!box) {
                pill.style.setProperty("--pill-o", "0");
                return;
            }
            const instant = !animate || !placed;
            if (instant) pill.dataset.ready = "false";
            pill.style.setProperty("--pill-x", `${box.x}px`);
            pill.style.setProperty("--pill-y", `${box.y}px`);
            pill.style.setProperty("--pill-w", `${box.w}px`);
            pill.style.setProperty("--pill-h", `${box.h}px`);
            pill.style.setProperty("--pill-o", "1");
            if (instant) arm(pill);
            placed = true;
        };
        const move = () => write(read(), true);
        const mo = watch ? new MutationObserver(move) : null;
        mo?.observe(container, { attributes: true, attributeFilter: [watch!], subtree: true, childList: true });
        // rows that fold above the chosen one carry it along: the pill goes with it, frame by frame
        let folding = 0;
        const follow = () => {
            write(read(), false);
            folding = folding > 0 ? folding - 1 : 0;
            if (folding) requestAnimationFrame(follow);
        };
        const fold = (event: Event) => {
            if ((event as TransitionEvent).propertyName !== "grid-template-rows") return;
            const running = folding > 0;
            // some frames past the fold's own length
            folding = 20;
            if (!running) requestAnimationFrame(follow);
        };
        container.addEventListener("transitionrun", fold);
        // The observer's first report comes after layout and before paint: the first placement is left to it, so
        // drawing a pill forces no layout of its own.
        const unwatch = typeof ResizeObserver !== "undefined" ? watchSize(container, { read, write }) : (move(), null);
        held.current = { container, pill, selector, move, stop: () => { mo?.disconnect(); unwatch?.(); container.removeEventListener("transitionrun", fold); folding = 0; } };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selector, ...deps]);

    useLayoutEffect(() => () => {
        held.current?.stop();
        held.current = null;
    }, []);

    return { containerRef, pillRef };
}
