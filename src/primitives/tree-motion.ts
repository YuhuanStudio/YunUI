// What moves in a `Tree`. Rows are all one height, so where a row stands is its index; every motion is a transform
// from one such place to another, and no row is measured or drawn again for it. Not exported from the package.

import { prefersReducedMotion } from "../lib/motion-env";

export const MS = 160;
export const EASE = "cubic-bezier(0, 0, 0.2, 1)";

export const rowsOf = (list: Element) => Array.from(list.querySelectorAll<HTMLElement>("[role=treeitem]"));

/** How far a row is from its place just now, mid-glide or not. */
export function shiftOf(node: HTMLElement): number {
    if (!node.style.transform && !node.getAnimations?.().length) return 0;
    const matrix = /matrix(3d)?\((.+)\)/.exec(getComputedStyle(node).transform);
    return matrix ? Number(matrix[2].split(",")[matrix[1] ? 13 : 5]) : 0;
}

/** From `from` px away to `to` px away from its place, where it stays. A glide cut short goes on from where it was. */
export function glide(node: HTMLElement, from: number, to: number) {
    node.getAnimations?.().forEach((animation) => animation.cancel());
    node.style.transform = to ? `translateY(${to}px)` : "";
    if (prefersReducedMotion() || Math.abs(from - to) < 0.5) return;
    node.animate?.([{ transform: `translateY(${from}px)` }, { transform: `translateY(${to}px)` }], { duration: MS, easing: EASE });
}

/**
 * A row that comes or goes is covered and uncovered by the rows that glide over its place, never drawn through them:
 * its clip moves with them, on the same curve. `from` and `to` are the parts of the whole glide in which it happens.
 */
function wipe(node: HTMLElement, from: number, to: number, coming: boolean) {
    if (prefersReducedMotion()) return;
    // a little ahead of the row that covers it, a little behind the one that leaves it: engines do not move a clip
    // and a transform in quite the same frame
    const margin = coming ? 0.08 : -0.08;
    const [start, end] = [Math.min(1, Math.max(0, from + margin)), Math.min(1, Math.max(0, to + margin))];
    const whole = "inset(0 0 0% 0)";
    const none = "inset(0 0 100% 0)";
    const [first, last] = coming ? [none, whole] : [whole, none];
    node.animate?.([{ clipPath: first, offset: 0 }, { clipPath: first, offset: start }, { clipPath: last, offset: end }, { clipPath: last, offset: 1 }], { duration: MS, easing: EASE, fill: "forwards" });
}

/** Runs of rows that are next to each other: each with its place in the run and the run's length. */
function runs<T>(items: { index: number; item: T }[]) {
    const out: { item: T; index: number; k: number; length: number }[] = [];
    let start = 0;
    items.sort((a, b) => a.index - b.index);
    for (let i = 1; i <= items.length; i++) {
        if (i < items.length && items[i].index === items[i - 1].index + 1) continue;
        for (let n = start; n < i; n++) out.push({ ...items[n], k: n - start, length: i - start });
        start = i;
    }
    return out;
}

/**
 * The rows a folder took with it when it shut: copies of them, where they stood, until the rows below have risen over
 * them. `gone` are their old elements and places.
 */
export function leave(list: HTMLElement, gone: { node: HTMLElement; index: number }[], height: number) {
    if (prefersReducedMotion() || !gone.length) return;
    const far = (list.parentElement?.clientHeight || 600) + height;
    for (const { item, index, k, length } of runs(gone.map(({ node, index }) => ({ index, item: node })))) {
        const way = Math.min(length * height, far);
        if (k * height >= way) continue;
        const ghost = item.cloneNode(true) as HTMLElement;
        for (const name of ["role", "data-id", "tabindex", "aria-selected", "aria-expanded", "data-moving"]) ghost.removeAttribute(name);
        ghost.setAttribute("aria-hidden", "true");
        ghost.style.cssText += `;position:absolute;inset-inline:0;top:${index * height}px;pointer-events:none;transform:none`;
        list.append(ghost);
        wipe(ghost, 1 - ((k + 1) * height) / way, 1 - (k * height) / way, false);
        window.setTimeout(() => ghost.remove(), MS);
    }
}

/**
 * After the rows changed (a folder opened or shut, rows moved): each mounted row glides from where it was. `tops` are
 * the places rows were seen at; a row without one has just come.
 */
export function settle(list: Element, tops: ReadonlyMap<string, number>, at: ReadonlyMap<string, number>, height: number, shift: (id: string) => number = () => 0) {
    if (!tops.size) return;
    // from further than a screen it comes from a screen away: the eye cannot follow more
    const far = (list.parentElement?.clientHeight || 600) + height;
    const come: { index: number; item: HTMLElement }[] = [];
    for (const node of rowsOf(list)) {
        const id = node.dataset.id!;
        const index = at.get(id);
        if (index === undefined) continue;
        const to = shift(id);
        const seen = tops.get(id);
        if (seen === undefined) {
            glide(node, to, to);
            come.push({ index, item: node });
        } else glide(node, Math.max(-far, Math.min(far, seen - index * height)), to);
    }
    for (const { item, k, length } of runs(come)) {
        const way = Math.min(length * height, far);
        wipe(item, (k * height) / way, ((k + 1) * height) / way, true);
    }
}

