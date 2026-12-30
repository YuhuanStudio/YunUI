"use client";

// Columns of one width across the tables of a `columnGroup`. Fetched only by a table that names one. Not exported from
// the package.
//
// Each table says how wide its contents are and every table gets the widest. A width written here never comes back
// into what is measured (the columns are narrowed first), and nothing watches sizes, so there is no loop: a table
// measures when its contents change, in one frame, and the widths are written in the next.

import { useEffect, useRef, type RefObject } from "react";

type Widths = Record<string, number>;

export interface ColumnGroupProps {
    group: string;
    tableRef: RefObject<HTMLTableElement | null>;
    /** The columns this table shares: shown, with no width of their own. */
    ids: string[];
    minWidths: Widths;
    /** Rows come and go (a windowed table): a column does not shrink for the ones out of sight. */
    grow: boolean;
    /** The media query under which rows are cards: nothing is shared while it matches. */
    cards?: string;
    onWidths: (widths: Widths) => void;
}

const MAX_WIDTH = 800;

interface Member {
    natural: Widths;
    apply: (widths: Widths) => void;
}

const groups = new Map<string, Set<Member>>();
const due = new Set<string>();
let frame = 0;

function share(group: string) {
    due.add(group);
    frame ||= requestAnimationFrame(() => {
        frame = 0;
        for (const name of due) {
            const members = [...(groups.get(name) ?? [])];
            const widest: Widths = {};
            for (const { natural } of members) {
                for (const id in natural) widest[id] = Math.max(widest[id] ?? 0, natural[id]);
            }
            for (const member of members) member.apply(Object.fromEntries(Object.keys(member.natural).map((id) => [id, widest[id]])));
        }
        due.clear();
    });
}

/** How wide each column's contents are, its heading included. The table is left as it was found. */
function naturalWidths(table: HTMLTableElement, ids: string[], minWidths: Widths): Widths {
    const cols = Array.from(table.querySelectorAll<HTMLElement>("col[data-col]")).filter((col) => ids.includes(col.dataset.col!));
    const fill = table.querySelector<HTMLElement>("col[data-fill]");
    const before = [...cols, ...(fill ? [fill] : [])].map((col) => [col, col.style.width] as const);
    const layout = table.style.tableLayout;
    table.setAttribute("data-measuring", "");
    table.style.tableLayout = "fixed";
    cols.forEach((col) => { col.style.width = "1px"; });
    if (fill) fill.style.width = "";
    const found: Widths = {};
    const range = document.createRange();
    table.querySelectorAll<HTMLElement>("th[data-col], td[data-col]").forEach((cell) => {
        const id = cell.dataset.col!;
        if (!ids.includes(id)) return;
        // an open field is as wide as its column lets it be: the value under it says how wide the words are
        range.selectNodeContents((cell.querySelector(".yunui-dt-field") && cell.querySelector("button")) || cell);
        const inner = cell.querySelector<HTMLElement>("[data-natural]");
        const content = Math.max(inner ? Number(inner.dataset.natural) : 0, range.getBoundingClientRect?.().width ?? 0);
        if (!content) return;
        const style = getComputedStyle(cell);
        const width = Math.ceil(content + (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0)) + 2;
        found[id] = Math.min(MAX_WIDTH, Math.max(found[id] ?? minWidths[id] ?? 0, width));
    });
    before.forEach(([col, width]) => { col.style.width = width; });
    table.style.tableLayout = layout;
    table.removeAttribute("data-measuring");
    return found;
}

export function ColumnGroup({ group, tableRef, ids, minWidths, grow, cards, onWidths }: ColumnGroupProps) {
    const member = useRef<Member>({ natural: {}, apply: onWidths });
    member.current.apply = onWidths;
    const key = ids.join("\u0001");

    useEffect(() => {
        const self = member.current;
        const members = groups.get(group) ?? new Set<Member>();
        groups.set(group, members.add(self));
        return () => {
            members.delete(self);
            if (!members.size) groups.delete(group);
            share(group);
        };
    }, [group]);

    useEffect(() => {
        const table = tableRef.current;
        if (!table) return;
        const self = member.current;
        self.natural = Object.fromEntries(Object.entries(self.natural).filter(([id]) => ids.includes(id)));
        const narrow = cards ? window.matchMedia?.(cards) : undefined;
        let asked = 0;
        const ask = () => {
            asked ||= requestAnimationFrame(() => {
                asked = 0;
                const found = narrow?.matches ? {} : naturalWidths(table, ids, minWidths);
                if (grow) for (const id in self.natural) found[id] = Math.max(found[id] ?? 0, self.natural[id]);
                self.natural = found;
                share(group);
            });
        };
        ask();
        narrow?.addEventListener?.("change", ask);
        // words that arrive or change; the widths written here are attributes, which are not watched
        const observer = new MutationObserver(ask);
        observer.observe(table, { childList: true, characterData: true, subtree: true });
        // a late font is wider or narrower than the one measured
        let gone = false;
        void document.fonts?.ready.then(() => { if (!gone) ask(); });
        return () => {
            gone = true;
            observer.disconnect();
            narrow?.removeEventListener?.("change", ask);
            cancelAnimationFrame(asked);
        };
    }, [group, key, grow, cards]); // eslint-disable-line react-hooks/exhaustive-deps

    return null;
}
