"use client";

import * as React from "react";
import { prefersReducedMotion, useIsomorphicLayoutEffect } from "./motion-env";

/**
 * Drag to reorder a vertical list, by mouse, touch, pen and keyboard. The host owns the order: nothing moves for good
 * until `onReorder` hands it the new one and it renders it.
 *
 *     const reorder = useReorder({ ids: items.map((i) => i.id), onReorder: (ids) => setItems(byIds(items, ids)) });
 *     <ul>
 *       {items.map((item) => (
 *         <li key={item.id} {...reorder.item(item.id)}>
 *           <button type="button" aria-label={`Move ${item.name}`} {...reorder.handle(item.id)}><GripVertical /></button>
 *         </li>
 *       ))}
 *     </ul>
 *     {reorder.status}   // outside the list: the spoken instructions and positions
 *
 * - `ids` are in the order the rows are drawn. Every row spreads `item(id)` (its ref); what starts a drag spreads
 *   `handle(id)`. Both return the same object every time, so memoized rows are not drawn again.
 * - Keyboard: Space or Enter picks up, Up / Down / Home / End move, Space or Enter drops, Escape puts it back.
 * - While dragging nothing renders: rows are moved with `transform` on the DOM. The moved row has
 *   `data-reorder="active"`; style it with `data-[reorder=active]:…`. Do not set `transform` or `transition` in the
 *   `style` of a row.
 * - `canMove(id)` false pins a row: it cannot be picked up and no other row passes it (done steps of a plan).
 * - Put the new order in state inside `onReorder`, straight away; if the host saves and refuses, set the old one back.
 */
export function useReorder(options: UseReorderOptions): UseReorder {
    const latest = React.useRef(options);
    latest.current = options;
    const nodes = React.useRef(new Map<string, HTMLElement>());
    const cache = React.useRef({ items: new Map<string, ReorderItemProps>(), handles: new Map<string, ReorderHandleProps>() });
    const session = React.useRef<Session | null>(null);
    const landing = React.useRef<{ id: string; top: number; handle: HTMLElement; focus: boolean } | null>(null);
    const live = React.useRef<HTMLSpanElement | null>(null);
    const pending = React.useRef<Session | null>(null);
    const hintId = React.useId();
    const [, setDrops] = React.useState(0);

    const say = (kind: "pickedUp" | "moved" | "dropped" | "cancelled", id: string, index: number) => {
        const { labels, ids, name } = latest.current;
        const words = labels?.[kind] ?? WORDS[kind];
        if (live.current) live.current.textContent = words(name?.(id) ?? "", index + 1, ids.length);
    };

    const end = (commit: boolean) => {
        const s = session.current;
        if (!s) return;
        session.current = null;
        s.stop();
        if (!s.lifted) return;
        const moved = commit && s.to !== s.from;
        const node = s.els[s.from];
        node.removeAttribute("data-reorder");
        if (!moved) {
            // everything glides home
            for (const el of s.els) el.style.transform = "";
            say("cancelled", s.id, s.from);
            const clear = () => { for (const el of s.els) if (!session.current) el.style.transition = el.style.zIndex = el.style.position = ""; };
            if (prefersReducedMotion()) clear();
            else window.setTimeout(clear, GLIDE_MS);
            return;
        }
        const ids = s.ids.slice();
        ids.splice(s.from, 1);
        ids.splice(s.to, 0, s.id);
        landing.current = { id: s.id, top: node.getBoundingClientRect().top, handle: s.handle, focus: s.handle === document.activeElement };
        s.settle = () => { for (const el of s.els) el.style.transition = el.style.transform = el.style.zIndex = el.style.position = ""; };
        pending.current = s;
        say("dropped", s.id, s.to);
        // in one batch with what the host sets, so the rows are cleared in the same paint as the new order
        setDrops((n) => n + 1);
        latest.current.onReorder(ids, { id: s.id, from: s.from, to: s.to });
    };
    const endRef = React.useRef(end);
    endRef.current = end;

    const key = options.ids.join("\n");
    useIsomorphicLayoutEffect(() => {
        const s = session.current;
        // rows came or went under the drag: what was measured no longer holds
        if (s && s.key !== key) endRef.current(false);
    }, [key]);

    useIsomorphicLayoutEffect(() => {
        const s = pending.current;
        const land = landing.current;
        if (!s || !land) return;
        pending.current = landing.current = null;
        s.settle?.();
        const node = nodes.current.get(land.id);
        if (!node) return;
        // a moved node loses the focus
        if (land.focus && land.handle.isConnected && document.activeElement !== land.handle) land.handle.focus({ preventScroll: true });
        const from = land.top - node.getBoundingClientRect().top;
        if (from && !prefersReducedMotion()) node.animate?.([{ transform: `translateY(${from}px)` }, { transform: "none" }], { duration: GLIDE_MS, easing: "ease-out" });
    });

    React.useEffect(() => () => session.current?.stop(), []);

    /** Measures the rows and readies them to move. */
    const begin = (id: string, handle: HTMLElement): Session | null => {
        const { ids, disabled, canMove } = latest.current;
        const from = ids.indexOf(id);
        if (disabled || from < 0 || canMove?.(id) === false) return null;
        endRef.current(false);
        const els = ids.map((one) => nodes.current.get(one)!);
        if (els.some((el) => !el)) return null;
        let min = from;
        let max = from;
        while (min > 0 && canMove?.(ids[min - 1]) !== false) min--;
        while (max < ids.length - 1 && canMove?.(ids[max + 1]) !== false) max++;
        const s: Session = { id, from, to: from, min, max, ids: ids.slice(), key: ids.join("\n"), els, handle, lifted: false, tops: [], heights: [], gap: 0, stop: () => {} };
        session.current = s;
        return s;
    };

    const lift = (s: Session) => {
        for (const el of s.els) el.style.transform = el.style.transition = "";
        const rects = s.els.map((el) => el.getBoundingClientRect());
        s.tops = rects.map((r) => r.top);
        s.heights = rects.map((r) => r.height);
        const next = s.from + 1 < s.els.length ? s.from + 1 : s.from - 1;
        s.gap = next < 0 ? 0 : Math.max(0, next > s.from ? s.tops[next] - s.tops[s.from] - s.heights[s.from] : s.tops[s.from] - s.tops[next] - s.heights[next]);
        const glide = prefersReducedMotion() ? "" : `transform ${GLIDE_MS}ms ease-out`;
        s.els.forEach((el, i) => { if (i !== s.from) el.style.transition = glide; });
        const node = s.els[s.from];
        node.setAttribute("data-reorder", "active");
        node.style.position = "relative";
        node.style.zIndex = "1";
        s.lifted = true;
        say("pickedUp", s.id, s.from);
    };

    /** The other rows step aside for the moved one; only those whose side changed are written. */
    const place = (s: Session, to: number) => {
        if (to === s.to) return;
        const shift = s.heights[s.from] + s.gap;
        const low = Math.min(s.to, to, s.from);
        const high = Math.max(s.to, to, s.from);
        for (let i = low; i <= high; i++) {
            if (i === s.from) continue;
            const by = i > s.from && i <= to ? -shift : i < s.from && i >= to ? shift : 0;
            s.els[i].style.transform = by ? `translateY(${by}px)` : "";
        }
        s.to = to;
        say("moved", s.id, to);
    };

    /** How far the moved row goes to rest in place `to`. */
    const rest = (s: Session, to: number) => (to > s.from ? s.tops[to] + s.heights[to] - s.tops[s.from] - s.heights[s.from] : s.tops[to] - s.tops[s.from]);

    const startPointer = (id: string, event: React.PointerEvent<HTMLElement>) => {
        if (event.button !== 0 || !event.isPrimary) return;
        const handle = event.currentTarget;
        const s = begin(id, handle);
        if (!s) return;
        // no text selection, and no focus ring on a row moved with the pointer
        event.preventDefault();
        const pointer = event.pointerId;
        const startY = event.clientY;
        let y = startY;
        let frame = 0;
        const scroller = scrollerOf(s.els[s.from]);
        const scrolled = () => {
            let sum = 0;
            for (let el = s.els[s.from].parentElement; el; el = el.parentElement) sum += el.scrollTop;
            return sum;
        };
        let start = 0;

        const follow = () => {
            // the row stays inside the places it may take
            const dy = Math.min(rest(s, s.max) + 12, Math.max(rest(s, s.min) - 12, y - startY + scrolled() - start));
            s.els[s.from].style.transform = `translateY(${dy}px)`;
            const top = s.tops[s.from] + dy;
            const bottom = top + s.heights[s.from];
            let to = s.from;
            while (to < s.max && bottom > s.tops[to + 1] + s.heights[to + 1] / 2) to++;
            while (to > s.min && top < s.tops[to - 1] + s.heights[to - 1] / 2) to--;
            place(s, to);
        };
        const autoScroll = () => {
            frame = 0;
            const page = scroller === document.scrollingElement;
            const box = page ? { top: 0, bottom: window.innerHeight } : scroller.getBoundingClientRect();
            const up = Math.max(box.top, 0) + EDGE - y;
            const down = y - (Math.min(box.bottom, window.innerHeight) - EDGE);
            const by = up > 0 ? -Math.ceil(Math.min(up, EDGE) / 4) : down > 0 ? Math.ceil(Math.min(down, EDGE) / 4) : 0;
            if (!by) return;
            const was = scroller.scrollTop;
            scroller.scrollTop += by;
            if (scroller.scrollTop === was) return;
            follow();
            frame = requestAnimationFrame(autoScroll);
        };
        const move = (e: PointerEvent) => {
            if (e.pointerId !== pointer) return;
            y = e.clientY;
            if (!s.lifted) {
                if (Math.abs(y - startY) < 4) return;
                lift(s);
                start = scrolled();
            }
            follow();
            if (!frame) frame = requestAnimationFrame(autoScroll);
        };
        const up = (e: PointerEvent) => { if (e.pointerId === pointer) endRef.current(true); };
        const cancel = (e: PointerEvent) => { if (e.pointerId === pointer) endRef.current(false); };
        const wheel = () => { if (s.lifted) follow(); };
        const keys = (e: KeyboardEvent) => {
            if (e.key !== "Escape") return;
            e.preventDefault();
            e.stopPropagation();
            endRef.current(false);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", cancel);
        window.addEventListener("scroll", wheel, true);
        window.addEventListener("keydown", keys, true);
        s.stop = () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
            window.removeEventListener("pointercancel", cancel);
            window.removeEventListener("scroll", wheel, true);
            window.removeEventListener("keydown", keys, true);
        };
    };

    /** Picks up by keyboard: the keys are heard on `window` first, so Escape does not also close a dialog around. */
    const startKeys = (id: string, handle: HTMLElement) => {
        const s = begin(id, handle);
        if (!s) return;
        lift(s);
        const keys = (e: KeyboardEvent) => {
            if (e.key === "Tab") return;
            const to = e.key === "ArrowUp" ? s.to - 1 : e.key === "ArrowDown" ? s.to + 1 : e.key === "Home" ? s.min : e.key === "End" ? s.max : null;
            const drop = e.key === " " || e.key === "Enter";
            if (to === null && !drop && e.key !== "Escape") return;
            e.preventDefault();
            e.stopPropagation();
            if (to === null) return endRef.current(drop);
            const next = Math.min(s.max, Math.max(s.min, to));
            if (next === s.to) return;
            const node = s.els[s.from];
            node.style.transition = prefersReducedMotion() ? "" : `transform ${GLIDE_MS}ms ease-out`;
            node.style.transform = `translateY(${rest(s, next)}px)`;
            place(s, next);
            reveal(node, s.tops[s.from] + rest(s, next), s.heights[s.from]);
        };
        window.addEventListener("keydown", keys, true);
        // rows were measured where they stood, so scrolling by hand is followed by `reveal` only
        s.stop = () => window.removeEventListener("keydown", keys, true);
    };

    /** Keeps the row in sight as the arrows move it, and keeps what was measured true after the scroll. */
    const reveal = (node: HTMLElement, top: number, height: number) => {
        const s = session.current;
        const scroller = scrollerOf(node);
        const page = scroller === document.scrollingElement;
        const box = page ? { top: 0, bottom: window.innerHeight } : scroller.getBoundingClientRect();
        const by = top < box.top ? top - box.top : top + height > box.bottom ? top + height - box.bottom : 0;
        if (!s || !by) return;
        const was = scroller.scrollTop;
        scroller.scrollTop += by;
        const done = scroller.scrollTop - was;
        s.tops = s.tops.map((t) => t - done);
    };

    const item = (id: string): ReorderItemProps => {
        let props = cache.current.items.get(id);
        if (!props) {
            props = { ref: (node) => { if (node) nodes.current.set(id, node); else nodes.current.delete(id); }, "data-reorder-item": "" };
            cache.current.items.set(id, props);
        }
        return props;
    };

    const actions = React.useRef({ startPointer, startKeys });
    actions.current = { startPointer, startKeys };
    const handle = (id: string): ReorderHandleProps => {
        let props = cache.current.handles.get(id);
        if (!props) {
            props = {
                onPointerDown: (event) => actions.current.startPointer(id, event),
                onKeyDown: (event) => {
                    if ((event.key !== " " && event.key !== "Enter") || session.current) return;
                    event.preventDefault();
                    actions.current.startKeys(id, event.currentTarget);
                },
                // a screen reader presses with a click and sends no key
                onClick: (event) => {
                    if (event.detail !== 0) return;
                    if (session.current) endRef.current(true);
                    else actions.current.startKeys(id, event.currentTarget);
                },
                onBlur: () => { if (session.current?.id === id) endRef.current(false); },
                "aria-describedby": hintId,
                "data-reorder-handle": "",
                style: { touchAction: "none" },
            };
            cache.current.handles.set(id, props);
        }
        return props;
    };

    const status = React.createElement(
        React.Fragment,
        null,
        React.createElement("span", { id: hintId, hidden: true }, options.labels?.instructions ?? WORDS.instructions),
        React.createElement("span", { ref: live, role: "status", "aria-live": "assertive", className: "sr-only" }),
    );

    return { item, handle, status };
}

const GLIDE_MS = 160;
const EDGE = 48;

const at = (name: string, position: number, total: number) => `${name ? `${name}, ` : ""}position ${position} of ${total}`;
const WORDS: Required<ReorderLabels> = {
    instructions: "Press Space or Enter to pick up, the arrow keys to move, Space or Enter to drop, Escape to cancel.",
    pickedUp: (name, position, total) => `Picked up. ${at(name, position, total)}.`,
    moved: (name, position, total) => `${at(name, position, total)}.`,
    dropped: (name, position, total) => `Dropped. ${at(name, position, total)}.`,
    cancelled: (name, position, total) => `Cancelled. ${at(name, position, total)}.`,
};

function scrollerOf(node: HTMLElement): Element {
    for (let el = node.parentElement; el && el !== document.body; el = el.parentElement) {
        if (el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY)) return el;
    }
    return document.scrollingElement ?? document.documentElement;
}

interface Session {
    id: string;
    from: number;
    to: number;
    min: number;
    max: number;
    ids: string[];
    key: string;
    els: HTMLElement[];
    handle: HTMLElement;
    lifted: boolean;
    tops: number[];
    heights: number[];
    gap: number;
    stop: () => void;
    settle?: () => void;
}

export interface ReorderLabels {
    /** Read with the handle: how to use it. */
    instructions?: string;
    /** Spoken at each step; `name` is what `name(id)` gave, or empty; `position` counts from 1. */
    pickedUp?: (name: string, position: number, total: number) => string;
    moved?: (name: string, position: number, total: number) => string;
    dropped?: (name: string, position: number, total: number) => string;
    cancelled?: (name: string, position: number, total: number) => string;
}

export interface ReorderMove {
    id: string;
    from: number;
    to: number;
}

export interface UseReorderOptions {
    /** The ids of the rows, in the order they are drawn. */
    ids: readonly string[];
    /** A row was dropped somewhere else. `ids` is the new order. */
    onReorder: (ids: string[], move: ReorderMove) => void;
    /** Nothing can be picked up. */
    disabled?: boolean;
    /** False pins a row: it cannot be picked up, and no row passes it. */
    canMove?: (id: string) => boolean;
    /** The words a row is spoken by. */
    name?: (id: string) => string;
    labels?: ReorderLabels;
}

export interface ReorderItemProps {
    ref: (node: HTMLElement | null) => void;
    "data-reorder-item": "";
}

export interface ReorderHandleProps {
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => void;
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
    onClick: (event: React.MouseEvent<HTMLElement>) => void;
    onBlur: () => void;
    "aria-describedby": string;
    "data-reorder-handle": "";
    style: React.CSSProperties;
}

export interface UseReorder {
    item: (id: string) => ReorderItemProps;
    handle: (id: string) => ReorderHandleProps;
    /** Render once, outside the list: the spoken instructions and positions. */
    status: React.ReactNode;
}
