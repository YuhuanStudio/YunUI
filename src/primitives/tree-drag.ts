// Dragging the rows of a `Tree`: fetched by a tree that can move its rows, and by no other. Not exported from the
// package.

import { prefersReducedMotion } from "../lib/motion-env";
import { EASE, glide, MS, rowsOf, settle, shiftOf } from "./tree-motion";
import { DEEPEST, INDENT, isFolder, rails, ROW, type Entry, type TreeMove, type TreeNode } from "./tree-shape";

type Flat = Entry;

/* ---------- the row in the hand ---------- */

export interface Held {
    node: HTMLDivElement;
    /** Follows the pointer: no easing. */
    follow: (dx: number, dy: number) => void;
    /** Where the copy would be on the screen, were it not stepped aside. */
    box: () => { left: number; right: number; top: number; bottom: number };
    /** Stepped along by so much, so as not to lie on something. */
    aside: (by: number) => void;
    /** Over a folder it draws in and steps along, past the folder's name, which has to stay readable. */
    into: (folder: HTMLElement | null) => void;
    /** Glides to a place (as far from where it was lifted) and is gone. `shrink`: into something. */
    leave: (dx: number, dy: number, shrink: boolean, done: () => void) => void;
    remove: () => void;
}

const SURFACE = "rounded-xl border border-border bg-card";

/**
 * A light copy of the row, its icon and name, laid over the row it came from; `count` rows lie gathered under it.
 * It is put in the tree's own root (a shadow root keeps its styles), placed on the screen, and heard by nobody.
 */
function keepHeld(root: HTMLElement, row: HTMLElement, name: string, count: number, rtl: boolean, others: number[] = []): Held {
    const doc = root.ownerDocument;
    const make = (tag: string, className: string) => {
        const el = doc.createElement(tag);
        el.className = className;
        return el;
    };
    const node = make("div", "yunui-tree-held") as HTMLDivElement;
    node.setAttribute("aria-hidden", "true");
    const body = make("div", "yunui-tree-held-body");
    for (let i = Math.min(2, count - 1); i > 0; i--) {
        const under = make("div", `yunui-tree-held-under ${SURFACE}`);
        const x = (rtl ? -4 : 4) * i;
        under.style.translate = `${x}px ${4 * i}px`;
        body.append(under);
        // the other rows come to lie under it from where they stood
        if (others[i - 1] !== undefined && !prefersReducedMotion()) under.animate?.([{ translate: `0 ${others[i - 1]}px` }, { translate: `${x}px ${4 * i}px` }], { duration: MS, easing: EASE });
    }
    const card = make("div", `yunui-tree-held-card shadow-raised text-ui font-medium text-foreground ${SURFACE}`);
    card.append(make("span", "yunui-tree-held-line"));
    const icon = row.querySelector("[data-icon]")?.cloneNode(true) as HTMLElement | undefined;
    if (icon) {
        icon.classList.add("yunui-tree-held-icon");
        for (const drawing of icon.querySelectorAll("svg")) drawing.classList.add("yunui-tree-held-glyph");
        card.append(icon);
    }
    const text = make("span", "min-w-0 truncate");
    text.textContent = name;
    card.append(text);
    if (count > 1) {
        const many = make("span", "shrink-0 text-xs font-normal tabular-nums text-muted-foreground");
        many.textContent = String(count);
        card.append(many);
    }
    body.append(card);
    node.append(body);
    root.append(node);

    // where the row's own icon (or name) starts, so that the copy lies exactly on it
    const from = (row.querySelector("[data-icon]") ?? row.querySelector("[data-name]") ?? row).getBoundingClientRect();
    const box = row.getBoundingClientRect();
    node.style.height = `${box.height}px`;
    node.style.maxWidth = `${Math.min(280, box.width * 0.85)}px`;
    // a transformed dialog around it makes `fixed` count from there: measure where zero is
    const zero = node.getBoundingClientRect();
    const pad = 14;
    const left = (rtl ? from.right + pad - zero.width : from.left - pad) - zero.left;
    const top = box.top - zero.top;
    let at = { x: 0, y: 0 };
    const place = (dx: number, dy: number) => `translate(${left + dx}px, ${top + dy}px)`;
    const follow = (dx: number, dy: number) => {
        at = { x: dx, y: dy };
        node.style.transform = place(dx, dy);
    };
    follow(0, 0);
    const width = node.offsetWidth;
    const aside = (by: number) => { body.style.translate = by ? `${by}px 0` : ""; };
    let timer: number | undefined;
    const remove = () => {
        window.clearTimeout(timer);
        node.remove();
    };
    return {
        node,
        follow,
        aside,
        box: () => {
            const x = zero.left + left + at.x;
            const y = zero.top + top + at.y;
            return { left: x, right: x + width, top: y, bottom: y + box.height };
        },
        into: (folder) => {
            node.toggleAttribute("data-into", !!folder);
            const name = folder?.querySelector("[data-name] .invisible")?.getBoundingClientRect();
            if (!name) return aside(0);
            const card = node.getBoundingClientRect();
            // never past the folder's own row
            const room = folder!.getBoundingClientRect();
            const by = rtl ? Math.min(0, Math.max(name.left - 10 - card.right, room.left - card.left)) : Math.max(0, Math.min(name.right + 10 - card.left, room.right - card.right));
            aside(by);
        },
        leave: (dx, dy, shrink, done) => {
            const finish = () => {
                remove();
                done();
            };
            if (prefersReducedMotion()) return finish();
            node.setAttribute("data-landing", "");
            node.removeAttribute("data-into");
            aside(0);
            const was = place(at.x, at.y);
            node.style.transform = place(dx, dy);
            node.animate?.([{ transform: was }, { transform: place(dx, dy) }], { duration: MS, easing: EASE });
            if (shrink) body.animate?.([{ transform: "none", opacity: 1 }, { transform: "scale(0.4)", opacity: 0 }], { duration: MS, easing: EASE, fill: "forwards" });
            timer = window.setTimeout(finish, MS);
        },
        remove,
    };
}

/* ---------- one drag ---------- */

export interface Live {
    rows: Flat[];
    at: ReadonlyMap<string, number>;
    all: ReadonlyMap<string, Entry>;
    open: ReadonlySet<string>;
    moving: (id: string) => string[];
    moveTo: (ids: string[], parentId: string | null, before: number) => { move: TreeMove; stays: boolean } | null;
    commitMove: (move: TreeMove, openInto: boolean) => void;
    setFolder: (node: TreeNode, open: boolean) => void;
}

export interface Drag {
    /** The rows were drawn again (`was`: their places before, if they changed). True when the drag has seen to them. */
    drawn: (was: ReadonlyMap<string, number> | null) => boolean;
    stop: () => void;
}

/**
 * A press that may become a drag. The row comes up into the hand, the others step aside and one place opens where it
 * would land. What is hit is worked out from row indices and the place that is open, never from rows on their way.
 */
export function beginDrag({ id, row, pointer, x0, y0, live, list, scroller, line, dragged, self, dropped }: {
    id: string; row: HTMLElement; pointer: number; x0: number; y0: number;
    live: React.RefObject<Live>; list: HTMLDivElement; scroller: HTMLElement; line: HTMLSpanElement;
    dragged: React.RefObject<boolean>; self: React.RefObject<Drag | null>; dropped: () => void;
}): Drag {
    const rtl = getComputedStyle(list).direction === "rtl";
    const [stem, twig, through] = [".yunui-tree-drop-stem", ".yunui-tree-drop-twig", ".yunui-tree-drop-through"].map((name) => line.querySelector<HTMLElement>(name)!);
    const height = row.offsetHeight || ROW;
    /** The room a row keeps at its ends. */
    const rowX = parseFloat(getComputedStyle(row)[rtl ? "paddingRight" : "paddingLeft"]) - Math.min(live.current.all.get(id)!.depth, DEEPEST) * INDENT || 14;
    let x = x0;
    let y = y0;
    let grip = 0;
    let held: Held | null = null;
    let ids: string[] = [];
    let carried: ReadonlySet<string> = new Set();
    /** The rows that stay, and the place open among them: in front of `stays[slot]`. */
    let stays: Flat[] = [];
    let place = new Map<string, number>();
    let slot = 0;
    let into: string | null = null;
    let target: TreeMove | null = null;
    let wait: { id: string; timer: number } | null = null;
    let frame = 0;
    /** Let go, and waiting to see what the host does with it. */
    let landing: { move: TreeMove; tops: Map<string, number> } | null = null;
    let over = false;

    const rowOf = (one: string) => rowsOf(list).find((node) => node.dataset.id === one);
    /** How far a row stands from its place while the drag goes on. */
    const shift = (one: string) => {
        const index = live.current.at.get(one);
        const stay = place.get(one);
        if (index === undefined || stay === undefined) return 0;
        // the slot closes over a folder that is aimed at only where that leaves the folder where it is
        const closed = into !== null && slot > (place.get(into) ?? 0);
        return (stay + (!closed && stay >= slot ? 1 : 0) - index) * height;
    };
    const apply = (instant = false) => {
        for (const node of rowsOf(list)) {
            const one = node.dataset.id!;
            const gone = carried.has(one);
            node.toggleAttribute("data-moving", gone);
            node.toggleAttribute("data-drop-into", one === into);
            node.toggleAttribute("data-waiting", one === wait?.id);
            if (gone) continue;
            const to = shift(one);
            if (node.dataset.shift !== String(to)) {
                node.dataset.shift = String(to);
                glide(node, instant ? to : shiftOf(node), to);
            }
        }
    };
    /** The rows that stay and those carried, worked out again whenever the rows change. */
    const sort = () => {
        const { rows, all } = live.current;
        const set = new Set(ids);
        const under = new Set<string>();
        for (const { node, parent } of rows) if (set.has(node.id) || (parent !== null && under.has(parent))) under.add(node.id);
        carried = under;
        stays = rows.filter((one) => !under.has(one.node.id) && all.has(one.node.id));
        place = new Map(stays.map((one, i) => [one.node.id, i]));
    };

    const unwait = () => {
        if (!wait) return;
        window.clearTimeout(wait.timer);
        rowOf(wait.id)?.removeAttribute("data-waiting");
        wait = null;
    };
    /**
     * The branch the rows would hang from turns to ink for the length of its children, and our line grows out of it
     * at the open place. The other branches that pass that place are carried across it, so none is broken there.
     */
    const showLine = (depth: number | null, parent: string | null = null) => {
        const was = !line.hidden;
        line.hidden = depth === null;
        if (depth === null) return;
        const side = rtl ? -1 : 1;
        const level = Math.min(depth, DEEPEST);
        /** Where a row is drawn while the place is open. */
        const drawn = (i: number) => i + (i >= slot ? 1 : 0);
        const top = parent === null ? 0 : drawn(place.get(parent)!) + 1;
        let last = slot;
        stays.forEach((one, i) => { if (one.parent === parent) last = Math.max(last, drawn(i)); });
        // appearing, it is simply there
        const glides = stem.style.transition;
        const all = [stem, twig];
        if (!was) for (const one of all) one.style.transition = "none";
        const across = `calc(var(--row-x) * ${side} + ${side * (7 + (level - 1) * INDENT)}px)`;
        // at the top level the branch is the whole tree: only its piece beside the open place
        const from = parent === null ? slot : top;
        stem.style.transform = `translate(${across}, ${from * height}px)`;
        stem.style.height = `${(parent === null ? 1 : last + 1 - from) * height}px`;
        twig.style.transform = `translate(${across}, ${slot * height + height / 2}px)`;
        through.style.transform = `translateY(${slot * height}px)`;
        through.style.setProperty("--rails", rails(((stays[slot - 1]?.rails ?? 0) & (stays[slot]?.rails ?? 0))));
        // the copy lies on the line's start only now and then; then it sits a little along
        const view = list.getBoundingClientRect();
        const start = (rtl ? view.right : view.left) + side * (rowX + 7 + (level - 1) * INDENT);
        const under = view.top + slot * height + height / 2;
        const copy = held!.box();
        const lies = copy.top < under && copy.bottom > under && (rtl ? copy.right > start - 20 && copy.left < start : copy.left < start + 20 && copy.right > start);
        held!.aside(lies ? start + side * 20 - (rtl ? copy.right : copy.left) : 0);
        if (!was) {
            void line.offsetWidth;
            for (const one of all) one.style.transition = glides;
        }
    };
    /** While the list moves under the hand the branch goes with it, not after it. */
    const hurry = (on: boolean) => { stem.style.transition = twig.style.transition = on ? "none" : ""; };

    const aim = () => {
        const { open, all, moveTo } = live.current;
        const box = list.getBoundingClientRect();
        // the middle of what is held
        const centre = (y - grip + height / 2 - box.top) / height;
        const v = Math.max(0, Math.min(stays.length, Math.floor(centre)));
        const part = Math.max(0, Math.min(0.999, centre - v));
        let folder: Flat | null = null;
        if (centre >= stays.length + 1) slot = stays.length;
        else if (v !== slot && centre >= 0) {
            const k = v < slot ? v : v - 1;
            const one = stays[k];
            const edge = one && isFolder(one.node) ? 0.25 : 0.5;
            if (one && isFolder(one.node) && part >= 0.25 && part <= 0.75 && moveTo(ids, one.node.id, one.node.children?.length ?? 0)?.stays === false) folder = one;
            else if (k >= slot && part >= 1 - edge) slot = k + 1;
            else if (k < slot && part < edge) slot = k;
        } else if (centre < 0) slot = 0;
        into = folder?.node.id ?? null;
        held?.into(folder ? rowOf(folder.node.id) ?? null : null);
        if (folder) {
            target = moveTo(ids, folder.node.id, folder.node.children?.length ?? 0)!.move;
            if (!open.has(folder.node.id) && wait?.id !== folder.node.id) {
                unwait();
                const node = folder.node;
                wait = { id: node.id, timer: window.setTimeout(() => { unwait(); live.current.setFolder(node, true); }, 700) };
            }
            showLine(null);
        } else {
            unwait();
            const above = stays[slot - 1];
            const below = stays[slot];
            const most = above ? above.depth + (isFolder(above.node) && open.has(above.node.id) ? 1 : 0) : 0;
            const least = Math.min(below?.depth ?? 0, most);
            // sideways from where it was taken: one step, one level
            const depth = Math.max(least, Math.min(most, all.get(id)!.depth + Math.round(((x - x0) * (rtl ? -1 : 1)) / INDENT)));
            let parent: string | null = null;
            let before = 0;
            if (above && depth > above.depth) parent = above.node.id;
            else if (above) {
                let entry: Entry = above;
                while (entry.depth > depth) entry = all.get(entry.parent!)!;
                parent = entry.parent;
                before = entry.index + 1;
            }
            const to = moveTo(ids, parent, before);
            target = to && !to.stays ? to.move : null;
            showLine(to ? depth : null, parent);
        }
        apply();
    };

    const autoScroll = () => {
        frame = 0;
        const box = scroller.getBoundingClientRect();
        const edge = 32;
        const by = y < box.top + edge ? -Math.ceil((box.top + edge - y) / 4) : y > box.bottom - edge ? Math.ceil((y - box.bottom + edge) / 4) : 0;
        const was = scroller.scrollTop;
        if (by) scroller.scrollTop += Math.max(-12, Math.min(12, by));
        if (scroller.scrollTop === was) return;
        hurry(true);
        aim();
        frame = requestAnimationFrame(autoScroll);
    };
    // rows that the window of a long list draws while it scrolls take their places at once
    const drawnRows = typeof MutationObserver === "undefined" ? null : new MutationObserver(() => apply(true));

    const lift = () => {
        const { moving, all } = live.current;
        ids = moving(id);
        sort();
        // the place opens where the pressed row was
        slot = live.current.rows.slice(0, live.current.at.get(id)).filter((one) => !carried.has(one.node.id)).length;
        grip = y0 - row.getBoundingClientRect().top;
        const top = row.getBoundingClientRect().top;
        held = keepHeld(scroller, row, all.get(id)!.node.label, ids.length, rtl, ids.filter((one) => one !== id).slice(0, 2).map((one) => rowOf(one)?.getBoundingClientRect().top ?? top).map((y) => y - top));
        dragged.current = true;
        list.setAttribute("data-dragging", "");
        scroller.setPointerCapture?.(pointer);
        drawnRows?.observe(list, { childList: true, subtree: true });
    };

    const unhear = () => {
        cancelAnimationFrame(frame);
        drawnRows?.disconnect();
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", cancel);
        window.removeEventListener("keydown", keys, true);
        window.removeEventListener("selectstart", still);
    };
    /** Where the rows are seen just now; the drag's own marks are taken off them. */
    const release = () => {
        const tops = new Map<string, number>();
        for (const node of rowsOf(list)) {
            const index = live.current.at.get(node.dataset.id!);
            if (index !== undefined) tops.set(node.dataset.id!, index * height + shiftOf(node));
            node.removeAttribute("data-drop-into");
            node.removeAttribute("data-waiting");
            delete node.dataset.shift;
        }
        unwait();
        showLine(null);
        list.removeAttribute("data-dragging");
        // the click that follows the release is not a choice
        setTimeout(() => { dragged.current = false; }, 0);
        return tops;
    };
    const show = () => {
        for (const node of rowsOf(list)) node.removeAttribute("data-moving");
        over = true;
        if (self.current === session) self.current = null;
    };
    /** The copy goes to the row it now is (or was), or into the folder that took it. */
    const fly = () => {
        const { at, all, rows } = live.current;
        const first = ids[0];
        const from = before.get(id) ?? 0;
        const index = at.get(id) ?? at.get(first);
        const box = list.getBoundingClientRect();
        const start = box.top + from * height;
        let to = index;
        let shrink = false;
        if (to === undefined) {
            // out of sight inside a shut folder
            for (let up = all.get(first)?.parent ?? null; up !== null && to === undefined; up = all.get(up)!.parent) to = at.get(up);
            shrink = true;
        }
        const depth = shrink ? 0 : (rows[to!]?.depth ?? 0) - (before.depth ?? 0);
        held?.leave((rtl ? -1 : 1) * depth * INDENT, box.top + (to ?? from) * height - (before.top ?? start), shrink, show);
    };
    /** Where the pressed row was when it was lifted. */
    const before = { top: 0, depth: 0, get: (_: string) => 0 };

    const home = () => {
        const tops = release();
        const { at } = live.current;
        for (const node of rowsOf(list)) {
            const index = at.get(node.dataset.id!);
            if (index !== undefined && !carried.has(node.dataset.id!)) glide(node, tops.get(node.dataset.id!)! - index * height, 0);
        }
        fly();
    };

    const end = (commit: boolean) => {
        unhear();
        if (!held) {
            over = true;
            if (self.current === session) self.current = null;
            return;
        }
        if (!commit || !target) return home();
        landing = { move: target, tops: release() };
        live.current.commitMove(target, false);
        dropped();
    };

    const move = (e: PointerEvent) => {
        if (e.pointerId !== pointer) return;
        x = e.clientX;
        y = e.clientY;
        if (!held) {
            if (Math.hypot(x - x0, y - y0) < 5) return;
            before.top = row.getBoundingClientRect().top;
            before.depth = live.current.all.get(id)!.depth;
            const index = live.current.at.get(id)!;
            before.get = () => index;
            lift();
        }
        held!.follow(x - x0, y - y0);
        hurry(false);
        aim();
        if (!frame) frame = requestAnimationFrame(autoScroll);
    };
    const up = (e: PointerEvent) => { if (e.pointerId === pointer) end(true); };
    const cancel = (e: PointerEvent) => { if (e.pointerId === pointer) end(false); };
    const keys = (e: KeyboardEvent) => {
        if (e.key !== "Escape" || !held) return;
        e.preventDefault();
        e.stopPropagation();
        end(false);
    };
    // a drag is not a selection of the page's words
    const still = (e: Event) => e.preventDefault();
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("keydown", keys, true);
    window.addEventListener("selectstart", still);

    const session: Drag = {
        drawn: (was) => {
            if (over || !held) return false;
            if (landing) {
                const { move: asked, tops } = landing;
                landing = null;
                const { all, at } = live.current;
                const taken = asked.ids.every((one, i) => all.get(one)?.parent === asked.parentId && all.get(one)!.index === asked.index + i);
                // the rows that stay glide to where they are now; the one in the hand stays out until it has landed
                carried = new Set(rowsOf(list).map((node) => node.dataset.id!).filter((one) => asked.ids.includes(one)));
                for (const node of rowsOf(list)) node.toggleAttribute("data-moving", carried.has(node.dataset.id!));
                for (const one of carried) tops.delete(one);
                settle(list, tops, at, height);
                if (!taken) ids = asked.ids;
                fly();
                return true;
            }
            if (!was) return true;
            // a folder opened under the drag: the same place stays open
            const tops = new Map<string, number>();
            for (const node of rowsOf(list)) {
                const index = was.get(node.dataset.id!);
                if (index !== undefined) tops.set(node.dataset.id!, index * height + shiftOf(node));
                delete node.dataset.shift;
            }
            const front = stays[slot]?.node.id;
            sort();
            slot = front === undefined ? stays.length : place.get(front) ?? slot;
            for (const node of rowsOf(list)) {
                node.toggleAttribute("data-moving", carried.has(node.dataset.id!));
                node.dataset.shift = String(shift(node.dataset.id!));
            }
            settle(list, tops, live.current.at, height, shift);
            aim();
            return true;
        },
        stop: () => {
            unhear();
            if (held) {
                release();
                held.remove();
                for (const node of rowsOf(list)) {
                    node.style.transform = "";
                    node.removeAttribute("data-moving");
                }
            }
            over = true;
            if (self.current === session) self.current = null;
        },
    };
    return session;
}
