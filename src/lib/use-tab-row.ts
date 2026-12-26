"use client";

import { useRef, type RefObject } from "react";
import { prefersReducedMotion, useIsomorphicLayoutEffect } from "./motion-env";

/** How far from a faded edge still counts as out of sight. */
const EDGE = 24;

/**
 * For a row of tabs that can be wider than its place: brings the chosen one into view, scrolling the row and nothing
 * else, and marks the edges where tabs are cut off (`data-tabs-cut-left` / `data-tabs-cut-right`, faded by the stylesheet).
 * Written straight to the DOM. A row the reader has scrolled is left there until another tab is chosen.
 */
export function useTabRow(ref: RefObject<HTMLElement | null>, items: string, active: string, deps: readonly unknown[] = []) {
    const held = useRef<{ row: HTMLElement; check: () => void; stop: () => void } | null>(null);

    useIsomorphicLayoutEffect(() => {
        const row = ref.current;
        if (held.current?.row === row) return held.current?.check();
        held.current?.stop();
        held.current = null;
        if (!row) return;

        let shown: Element | null = null;
        let moved = false;
        let client = 0, full = 0;

        const edges = () => {
            const all = row.querySelectorAll<HTMLElement>(items);
            const box = row.getBoundingClientRect();
            let left = false, right = false;
            // the first and the last are the outermost in either direction of writing
            for (const tab of [all[0], all[all.length - 1]]) {
                if (!tab) continue;
                const at = tab.getBoundingClientRect();
                left ||= at.left < box.left - 1;
                right ||= at.right > box.right + 1;
            }
            row.toggleAttribute("data-tabs-cut-left", left);
            row.toggleAttribute("data-tabs-cut-right", right);
        };

        const reveal = (tab: HTMLElement, smooth: boolean) => {
            if (row.scrollWidth <= row.clientWidth) return;
            const box = row.getBoundingClientRect();
            const at = tab.getBoundingClientRect();
            // a tab in plain sight stays where it is, under the pointer that chose it
            // at an end of the row there is no fade on that side
            const all = row.querySelectorAll(items);
            const end = tab === all[0] || tab === all[all.length - 1] ? 0 : EDGE;
            if (at.left >= box.left + end - 1 && at.right <= box.right - end + 1) return;
            // to the middle: its neighbours on both sides show there is more. The row clamps it at its ends.
            const by = at.left + at.width / 2 - (box.left + box.width / 2);
            row.scrollBy?.({ left: by, behavior: smooth && !prefersReducedMotion() ? "smooth" : "auto" });
        };

        const check = () => {
            const tab = row.querySelector<HTMLElement>(active);
            if (tab && tab !== shown) {
                reveal(tab, shown !== null);
                shown = tab;
                moved = false;
            }
            edges();
        };

        // the row or a label changed width (a turned phone, a late font, another language)
        const fit = () => {
            const tab = row.querySelector<HTMLElement>(active);
            // not for the few pixels a tab grows by when its words turn bold: that would cut a smooth scroll short
            const changed = row.clientWidth !== client || Math.abs(row.scrollWidth - full) > 8;
            client = row.clientWidth;
            full = row.scrollWidth;
            if (tab && changed && !moved) reveal(tab, false);
            shown = tab;
            edges();
        };
        const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(fit);
        const watch = () => {
            resize?.observe(row);
            row.querySelectorAll(items).forEach((tab) => resize?.observe(tab));
        };
        watch();
        const mutations = typeof MutationObserver === "undefined" ? null : new MutationObserver((records) => {
            if (records.some((record) => record.type === "childList")) watch();
            check();
        });
        mutations?.observe(row, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-state", "aria-current"] });
        const touched = () => { moved = true; };
        row.addEventListener("scroll", edges, { passive: true });
        row.addEventListener("wheel", touched, { passive: true });
        row.addEventListener("touchstart", touched, { passive: true });
        held.current = {
            row,
            check,
            stop: () => {
                resize?.disconnect();
                mutations?.disconnect();
                row.removeEventListener("scroll", edges);
                row.removeEventListener("wheel", touched);
                row.removeEventListener("touchstart", touched);
            },
        };
        // the observer's first report comes after layout and before paint: the first look is left to it
        if (!resize) check();
    }, deps);

    useIsomorphicLayoutEffect(() => () => {
        held.current?.stop();
        held.current = null;
    }, []);
}
