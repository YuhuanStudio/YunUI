// What a `Tree` and its drag both read: the sizes, a row's place in the whole, and the branches beside it.

import type * as React from "react";

/** Height of a row and the step of one level, in px. */
export const ROW = 32;
export const INDENT = 20;
/** Deeper than this stands where this does: a narrow column keeps room for names. */
export const DEEPEST = 8;

export interface TreeNode {
    /**
     * Buttons for this row (a "⋯" menu, a delete), at its end after `meta`. They come with the pointer or the keyboard,
     * stay while their menu is open, and are always there on touch. A press on one neither chooses, opens nor drags the
     * row. Room for them is kept, so nothing moves; Tab reaches those of the row that has the focus.
     */
    actions?: React.ReactNode;
    id: string;
    /** The name: shown, searched by typing, and changed in place. */
    label: string;
    /** 14px, before the name. */
    icon?: React.ReactNode;
    /** Its contents. Left out on a leaf, and on a folder that is not loaded yet (`hasChildren`). */
    children?: TreeNode[];
    /** A folder whose contents have not come: `onLoadChildren` is asked when it is opened. */
    hasChildren?: boolean;
    /** Quiet words at the far end: a count, a size. */
    meta?: React.ReactNode;
    /** Cannot be chosen, renamed or moved. It can still be opened. */
    disabled?: boolean;
}

export interface TreeMove {
    /** The rows that were moved, in the order they stood. */
    ids: string[];
    /** The folder they go into; null is the top. */
    parentId: string | null;
    /** Their place among its children, counted without them. */
    index: number;
}

/** `rails`: one bit a level, set where the branch of that level runs beside this row. */
export type Entry = { node: TreeNode; parent: string | null; depth: number; index: number; size: number; rails: number };

export const isFolder = (node: TreeNode) => node.children !== undefined || !!node.hasChildren;

const drawn = new Map<number, string>();
/** The pieces of branch a row draws, as backgrounds: 1px a level, under that parent's arrow. */
export function rails(mask: number): string {
    let css = drawn.get(mask);
    if (css === undefined) {
        const pieces: string[] = [];
        for (let k = 0; k < DEEPEST; k++) if (mask & (1 << k)) pieces.push(`linear-gradient(var(--rail), var(--rail)) calc(var(--row-x) + ${7 + k * INDENT}px) 0 / 1px 100% no-repeat`);
        drawn.set(mask, (css = pieces.join(",") || "none"));
    }
    return css;
}
