"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";

/** Lists shorter than this are rendered whole. */
export const WINDOW_FROM = 100;
/** Rows mounted and unmounted together. */
export const WINDOW_BLOCK = 30;
/** Height assumed for a row nobody has seen yet, in px; the real one replaces it. */
const ROW_ESTIMATE = 56;
/** How far outside the viewport rows are kept ready. */
const MARGIN = "600px 0px";

export function canWindow(count: number): boolean {
    return count >= WINDOW_FROM && typeof IntersectionObserver !== "undefined";
}

export function toBlocks<T>(rows: T[]): T[][] {
    const blocks: T[][] = [];
    for (let i = 0; i < rows.length; i += WINDOW_BLOCK) blocks.push(rows.slice(i, i + WINDOW_BLOCK));
    return blocks;
}

/**
 * A run of rows that exists only near the scroll viewport and leaves its exact height behind
 * otherwise. `keep` mounts it wherever it is (the highlighted or selected row must be in the
 * document to be scrolled to and announced); focus inside keeps it too.
 */
export function RowBlock({
    listRef,
    count,
    keep,
    onShown,
    children,
    as = "div",
    estimate = ROW_ESTIMATE,
    startShown = false,
    columns,
    className,
}: {
    listRef: RefObject<HTMLElement | null>;
    count: number;
    keep: boolean;
    onShown: (shown: boolean) => void;
    children: () => ReactNode;
    /** `tbody` for the rows of a table, where the room of an unmounted block is held by one spacer row. */
    as?: "div" | "tbody";
    /** Height assumed for a row not yet seen, in px. */
    estimate?: number;
    /** Draw the block before the observer has spoken (the first one, which is in sight). */
    startShown?: boolean;
    /** Cells the spacer row spans. */
    columns?: number;
    className?: string;
}) {
    const ref = useRef<HTMLDivElement & HTMLTableSectionElement>(null);
    const height = useRef(count * estimate);
    const [near, setNear] = useState(startShown);
    const shown = near || keep;

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        // without an observer nothing is ever out of sight
        if (typeof IntersectionObserver === "undefined") return setNear(true);
        const observer = new IntersectionObserver(
            (entries) => {
                const isNear = entries[entries.length - 1].isIntersecting;
                if (!isNear) {
                    if (el.contains(document.activeElement)) return;
                    if (el.childElementCount) height.current = el.offsetHeight;
                }
                setNear(isNear);
            },
            { root: listRef.current, rootMargin: MARGIN },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [listRef]);

    // Rows appearing above the viewport with another height than assumed would push what is being
    // read. Corrected here and not by scroll anchoring, which not every browser has: the scroll
    // container must set `overflow-anchor: none`, or both correct it.
    useLayoutEffect(() => {
        const el = ref.current;
        const list = listRef.current;
        if (!shown || !el || !list) return;
        const delta = el.offsetHeight - height.current;
        height.current = el.offsetHeight;
        if (delta && el.getBoundingClientRect().bottom - delta <= list.getBoundingClientRect().top) list.scrollTop += delta;
    }, [shown, listRef]);

    const report = useRef(onShown);
    useEffect(() => { report.current = onShown; });
    useEffect(() => {
        report.current(shown);
        return () => report.current(false);
    }, [shown]);

    if (as === "tbody") {
        return (
            <tbody ref={ref} className={className}>
                {shown ? children() : <tr aria-hidden="true" className="yunui-row-spacer"><td colSpan={columns} style={{ height: height.current, padding: 0, border: 0 }} /></tr>}
            </tbody>
        );
    }

    return (
        <div ref={ref} role="presentation" className={className} style={shown ? undefined : { height: height.current }}>
            {shown && children()}
        </div>
    );
}

/** Which blocks are mounted, by key. */
export function useShownBlocks(): [ReadonlySet<string>, (key: string, shown: boolean) => void] {
    const [keys, setKeys] = useState<ReadonlySet<string>>(() => new Set());
    const set = useCallback((key: string, shown: boolean) => {
        setKeys((current) => {
            if (current.has(key) === shown) return current;
            const next = new Set(current);
            if (shown) next.add(key);
            else next.delete(key);
            return next;
        });
    }, []);
    return [keys, set];
}
