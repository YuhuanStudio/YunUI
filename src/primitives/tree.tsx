"use client";

import * as React from "react";
import { useDirection } from "@radix-ui/react-direction";
import { ChevronRight, GripVertical } from "lucide-react";
import { cn } from "../lib/cn";
import { isComposingKey } from "../lib/composing";
import { useOffScreen } from "../lib/hooks";
import { mergeLabels } from "../lib/merge-labels";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { mirrorKey } from "../lib/roving";
import { onDemand } from "../lib/on-demand";
import { RowBlock, toBlocks, WINDOW_BLOCK, WINDOW_FROM } from "../lib/windowed-rows";
import { ContextMenu } from "./context-menu";
import { MiddleCut } from "./middle-cut";
import { StateMessage } from "./state-message";
import type { Drag } from "./tree-drag";
import { leave, rowsOf, settle, shiftOf } from "./tree-motion";
import { isFolder, rails, ROW, DEEPEST, type Entry, type TreeMove, type TreeNode } from "./tree-shape";

export type { TreeMove, TreeNode } from "./tree-shape";

/** The drag comes when a tree that can move its rows is first drawn. */
const fetchDrag = onDemand(() => import("./tree-drag"));

export interface TreeLabels {
    empty?: string;
    /** Said at the end of an open folder with nothing in it. */
    emptyFolder?: string;
    loading?: string;
    failed?: string;
    rename?: (name: string) => string;
    move?: (name: string) => string;
    /** At the end of a shut folder that holds more than one chosen row. */
    holds?: (count: number) => string;
    /** Spoken after a move. */
    moved?: (name: string, folder: string | null, position: number) => string;
    menu?: string;
}

const WORDS: Required<TreeLabels> = {
    empty: "Nothing here",
    emptyFolder: "Empty",
    loading: "Loading",
    failed: "Could not load",
    rename: (name) => `New name for ${name}`,
    move: (name) => `Move ${name}`,
    holds: (count) => `${count} chosen`,
    moved: (name, folder, position) => `${name} moved to ${folder ?? "the top"}, position ${position}.`,
    menu: "Context menu",
};

export interface TreeProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onSelect"> {
    nodes: TreeNode[];
    /** Open folders. */
    expanded?: string[];
    defaultExpanded?: string[];
    onExpandedChange?: (ids: string[]) => void;
    selected?: string[];
    defaultSelected?: string[];
    onSelectedChange?: (ids: string[]) => void;
    /** `multiple` adds Ctrl or Command and Shift with a press, Space, and Shift with the arrows. @defaultValue "single" */
    selectionMode?: "single" | "multiple" | "none";
    /** Enter, or a plain press: open the thing. */
    onActivate?: (node: TreeNode) => void;
    /** Asked once when a folder with `hasChildren` and no `children` opens; give the new `nodes` back. A promise that rejects is shown, and opening it again asks again. */
    onLoadChildren?: (node: TreeNode) => void | Promise<unknown>;
    /** Names can be changed: F2 or a double press on the name. */
    onRename?: (id: string, name: string) => void;
    /** The row whose name is being changed, so a menu can start it. */
    renaming?: string | null;
    onRenamingChange?: (id: string | null) => void;
    /** Rows can be dragged (on touch by their grip) and moved with Alt and the arrows. `moveTreeNodes` applies it. */
    onMove?: (move: TreeMove) => void;
    canMove?: (move: TreeMove) => boolean;
    /** `DropdownMenu` rows for a right press, a held finger or Shift+F10. `ids` is every chosen row when the pressed one is among them. */
    menu?: (node: TreeNode, ids: string[]) => React.ReactNode;
    /** The tree scrolls inside this height; without it the page scrolls it. From 100 rows only those near sight are drawn. */
    maxHeight?: number | string;
    labels?: TreeLabels;
}

/** `nodes` with a move applied: for hosts that keep the tree in state. */
export function moveTreeNodes(nodes: TreeNode[], { ids, parentId, index }: TreeMove): TreeNode[] {
    const taken = new Map<string, TreeNode>();
    const without = (list: TreeNode[]): TreeNode[] => list.flatMap((node) => {
        const next = node.children ? { ...node, children: without(node.children) } : node;
        if (!ids.includes(node.id)) return [next];
        taken.set(node.id, next);
        return [];
    });
    const rest = without(nodes);
    const moved = ids.flatMap((id) => taken.get(id) ?? []);
    const put = (list: TreeNode[]) => [...list.slice(0, index), ...moved, ...list.slice(index)];
    if (parentId === null) return put(rest);
    const into = (list: TreeNode[]): TreeNode[] => list.map((node) => (node.id === parentId ? { ...node, children: put(node.children ?? []) } : node.children ? { ...node, children: into(node.children) } : node));
    return into(rest);
}

type Flat = Entry;

/** A list the host may hold, as a set of our own. */
function useIds(given: string[] | undefined, initial: string[] | undefined, onChange: ((ids: string[]) => void) | undefined) {
    const [own, setOwn] = React.useState<string[]>(initial ?? []);
    const ids = given ?? own;
    const set = React.useMemo(() => new Set(ids), [ids]);
    const latest = React.useRef(ids);
    latest.current = ids;
    const write = (next: string[]) => {
        if (next.length === latest.current.length && next.every((id, i) => latest.current[i] === id)) return;
        latest.current = next;
        setOwn(next);
        onChange?.(next);
    };
    return [set, latest, write] as const;
}

interface RowProps {
    node: TreeNode;
    depth: number;
    /** `Entry.rails`. */
    branches: number;
    position: number;
    size: number;
    open: boolean;
    selected: boolean | undefined;
    stop: boolean;
    joinBefore: boolean;
    joinAfter: boolean;
    holds: number;
    loading: boolean;
    failed: boolean;
    renaming: boolean;
    movable: boolean;
    words: Required<TreeLabels>;
    done: (id: string, name: string | null) => void;
}

const Row = React.memo(function Row({ node, depth, branches, position, size, open, selected, stop, joinBefore, joinAfter, holds, loading, failed, renaming, movable, words, done }: RowProps) {
    const folder = isFolder(node);
    const line = React.useRef<HTMLSpanElement>(null);
    const offScreen = useOffScreen(line, loading, true);
    const empty = open && folder && !loading && !failed && node.children?.length === 0;
    return (
        <div
            role="treeitem"
            data-id={node.id}
            aria-level={depth + 1}
            aria-posinset={position}
            aria-setsize={size}
            aria-expanded={folder ? open : undefined}
            aria-selected={selected}
            aria-disabled={node.disabled || undefined}
            aria-busy={loading || undefined}
            tabIndex={stop ? 0 : -1}
            data-join-before={joinBefore ? "" : undefined}
            data-join-after={joinAfter ? "" : undefined}
            className={cn("nav-item yunui-tree-row", selected && "active", node.disabled && "text-muted-foreground")}
            style={{ "--nav-depth": Math.min(depth, DEEPEST), "--rails": rails(branches) } as React.CSSProperties}
        >
            <span ref={line} className="nav-state-indicator" aria-hidden="true" data-active={selected ? "true" : "false"} data-running={loading ? "true" : undefined} data-holds={!selected && holds ? "" : undefined} data-offscreen={offScreen ? "" : undefined} />
            <span aria-hidden="true" data-twist={folder ? "" : undefined} className="yunui-tree-twist">
                {folder && <ChevronRight className={cn("size-3.5 transition-transform duration-(--dur-fast) motion-reduce:transition-none", open ? "rotate-90" : "rtl:-scale-x-100")} />}
            </span>
            {node.icon != null && <span aria-hidden="true" data-icon="" className="flex shrink-0 text-muted-foreground [&_svg]:size-3.5">{node.icon}</span>}
            {renaming ? (
                <Rename name={node.label} label={words.rename(node.label)} folder={folder} done={(name) => done(node.id, name)} />
            ) : (
                // a name that does not fit is cut in the middle: its ending is what tells files apart
                <span data-name="" dir="ltr" className="flex min-w-0 flex-1 [[dir=rtl]_&]:justify-end" onPointerEnter={nameIfCut}>
                    <MiddleCut text={node.label} tail={endOf(node.label)} title="" className="min-w-0" />
                </span>
            )}
            {loading && <span className="sr-only">{words.loading}</span>}
            {failed ? (
                <span className="flex shrink-0 items-center gap-1.5 text-xs font-normal text-soft">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-(--error)" />
                    {words.failed}
                </span>
            ) : empty ? (
                <span className="shrink-0 text-xs font-normal text-muted-foreground">{words.emptyFolder}</span>
            ) : holds > 1 ? (
                <span className="shrink-0 text-xs font-normal tabular-nums text-muted-foreground">{words.holds(holds)}</span>
            ) : holds === 1 ? (
                <span className="sr-only">{words.holds(1)}</span>
            ) : node.meta != null ? (
                <bdi className="shrink-0 text-xs font-normal tabular-nums text-muted-foreground">{node.meta}</bdi>
            ) : null}
            {node.actions != null && !renaming && (
                <span data-actions="" data-native-menu="" className="yunui-tree-actions" onClick={apart} onDoubleClick={apart} onPointerDown={apart} onKeyDown={apart}>{node.actions}</span>
            )}
            {movable && (
                <span aria-hidden="true" data-grip="" className="yunui-tree-grip" title={words.move(node.label)}>
                    <GripVertical className="size-3.5" />
                </span>
            )}
        </div>
    );
});

/** A row's own buttons are not the row: what is done to them stays with them. Tab goes on as anywhere. */
const apart = (event: React.SyntheticEvent) => event.stopPropagation();

/** The ending that stays: the extension and a little before it. */
const endOf = (name: string) => {
    const dot = name.lastIndexOf(".");
    return dot > 0 && name.length - dot <= 8 ? name.length - dot + 3 : 6;
};
/** The whole name as a tooltip, only while it is drawn cut. */
const nameIfCut = (event: React.PointerEvent<HTMLElement>) => {
    const el = event.currentTarget;
    const cut = el.querySelector("[title] > [aria-hidden] + [aria-hidden]")?.textContent?.includes("…");
    if (cut) el.title = el.querySelector(".sr-only")?.textContent ?? "";
    else el.removeAttribute("title");
};

/** The name, being changed where it stands. */
function Rename({ name, label, folder, done }: { name: string; label: string; folder: boolean; done: (name: string | null) => void }) {
    const field = React.useRef<HTMLInputElement>(null);
    const over = React.useRef(false);
    const finish = (value: string | null) => {
        if (over.current) return;
        over.current = true;
        done(value);
    };
    React.useEffect(() => {
        // after a menu that asked for this has let go of the focus
        const timer = setTimeout(() => {
            field.current?.focus({ preventScroll: true });
            // a file keeps its ending unless it is chosen on purpose
            const dot = folder ? -1 : name.lastIndexOf(".");
            field.current?.setSelectionRange(0, dot > 0 ? dot : name.length);
        }, 0);
        return () => clearTimeout(timer);
    }, [name, folder]);
    return (
        <input
            ref={field}
            defaultValue={name}
            aria-label={label}
            spellCheck={false}
            autoComplete="off"
            data-native-menu=""
            className="-mx-1 h-6 min-w-0 flex-1 rounded-md bg-muted px-1 text-ui font-medium text-foreground outline-none pointer-coarse:text-base"
            onKeyDown={(event) => {
                event.stopPropagation();
                if (isComposingKey(event)) return;
                if (event.key === "Enter") {
                    event.preventDefault();
                    finish(event.currentTarget.value);
                } else if (event.key === "Escape") {
                    event.preventDefault();
                    finish(null);
                }
            }}
            onClick={(event) => event.stopPropagation()}
            onDoubleClick={(event) => event.stopPropagation()}
            onBlur={(event) => finish(event.currentTarget.value)}
        />
    );
}

/**
 * Files, folders, categories: the WAI-ARIA tree. The host holds the nodes; open and chosen rows may be its too.
 *
 * A faint branch a level says how deep, and the short line lives on it: a chosen row lights the piece of its parent's
 * branch beside it, chosen neighbours as one length; a shut folder that holds the choice keeps a stub; a folder being
 * loaded breathes its piece; and while rows are dragged, the branch they would hang from turns to ink.
 */
export const Tree = React.forwardRef<HTMLDivElement, TreeProps>(function Tree(
    { nodes, expanded, defaultExpanded, onExpandedChange, selected, defaultSelected, onSelectedChange, selectionMode = "single", onActivate, onLoadChildren, onRename, renaming: givenRenaming, onRenamingChange, onMove, canMove, menu, maxHeight, labels, className, style, onKeyDown, onClick, onDoubleClick, onPointerDown, onFocus, ...props },
    ref,
) {
    const words = mergeLabels(WORDS, labels);
    // the rows are memoised: the words reach them as one object while they are the same words
    const wordsKept = React.useRef(words);
    if (labels && (Object.keys(words) as (keyof TreeLabels)[]).some((key) => typeof words[key] === "string" && words[key] !== wordsKept.current[key])) wordsKept.current = words;

    const direction = useDirection();
    const [open, openIds, setOpen] = useIds(expanded, defaultExpanded, onExpandedChange);
    const [chosen, chosenIds, setChosen] = useIds(selected, defaultSelected, onSelectedChange);

    const all = React.useMemo(() => {
        const map = new Map<string, Entry>();
        // a branch runs from a folder's first child to its last: below the last one of a level it stops
        const walk = (list: TreeNode[], parent: string | null, depth: number, passing: number) => list.forEach((node, index) => {
            const own = depth > 0 && depth <= DEEPEST ? passing | (1 << (depth - 1)) : passing;
            map.set(node.id, { node, parent, depth, index, size: list.length, rails: own });
            if (node.children) walk(node.children, node.id, depth + 1, index === list.length - 1 ? passing : own);
        });
        walk(nodes, null, 0, 0);
        return map;
    }, [nodes]);

    const rows = React.useMemo(() => {
        const out: Flat[] = [];
        const walk = (list: TreeNode[]) => list.forEach((node) => {
            out.push(all.get(node.id)!);
            if (node.children && open.has(node.id)) walk(node.children);
        });
        walk(nodes);
        return out;
    }, [nodes, all, open]);
    const at = React.useMemo(() => new Map(rows.map((row, i) => [row.node.id, i])), [rows]);

    /** How many chosen rows are out of sight inside each shut folder. */
    const holds = React.useMemo(() => {
        const count = new Map<string, number>();
        for (const id of chosen) {
            let outer: string | null = null;
            for (let up = all.get(id)?.parent ?? null; up !== null; up = all.get(up)!.parent) if (!open.has(up)) outer = up;
            if (outer !== null) count.set(outer, (count.get(outer) ?? 0) + 1);
        }
        return count;
    }, [chosen, open, all]);

    const [cursor, setCursor] = React.useState<string | null>(null);
    // the row in the Tab order: where the focus was, else the first chosen row in sight, else the first
    const stop = cursor !== null && at.has(cursor) ? cursor : (rows.find((row) => chosen.has(row.node.id))?.node.id ?? rows[0]?.node.id);
    const anchor = React.useRef<string | null>(null);

    const root = React.useRef<HTMLDivElement>(null);
    const list = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => root.current!);

    const wantFocus = React.useRef(false);
    const rowOf = (id: string) => Array.from(list.current?.querySelectorAll<HTMLElement>("[role=treeitem]") ?? []).find((row) => row.dataset.id === id);
    const go = (id: string) => {
        wantFocus.current = true;
        setCursor(id);
        const row = rowOf(id);
        if (row) {
            row.focus({ preventScroll: true });
            row.scrollIntoView?.({ block: "nearest" });
            wantFocus.current = false;
        }
    };
    useIsomorphicLayoutEffect(() => {
        if (!wantFocus.current || cursor === null) return;
        const row = rowOf(cursor);
        if (!row) return;
        wantFocus.current = false;
        row.focus({ preventScroll: true });
        row.scrollIntoView?.({ block: "nearest" });
    });

    /* ---------- loading ---------- */

    const [loading, setLoading] = React.useState<ReadonlySet<string>>(() => new Set());
    const [failed, setFailed] = React.useState<ReadonlySet<string>>(() => new Set());
    const asked = React.useRef(new Set<string>());
    const mark = (set: React.Dispatch<React.SetStateAction<ReadonlySet<string>>>, id: string, on: boolean) => set((now) => {
        if (now.has(id) === on) return now;
        const next = new Set(now);
        if (on) next.add(id);
        else next.delete(id);
        return next;
    });
    const load = (node: TreeNode) => {
        if (!node.hasChildren || node.children || asked.current.has(node.id) || !onLoadChildren) return;
        asked.current.add(node.id);
        mark(setFailed, node.id, false);
        mark(setLoading, node.id, true);
        const fail = () => {
            asked.current.delete(node.id);
            mark(setLoading, node.id, false);
            mark(setFailed, node.id, true);
        };
        try {
            void Promise.resolve(onLoadChildren(node)).catch(fail);
        } catch {
            fail();
        }
    };
    // a folder that is open from the start, or by the host's hand
    React.useEffect(() => {
        for (const id of open) {
            const entry = all.get(id);
            if (entry && !failed.has(id)) load(entry.node);
        }
    }, [open, all]);

    const setFolder = (node: TreeNode, next: boolean) => {
        if (!isFolder(node)) return;
        if (failed.has(node.id)) {
            mark(setFailed, node.id, false);
            next = true;
        }
        if (next) load(node);
        const ids = openIds.current;
        if (ids.includes(node.id) !== next) setOpen(next ? [...ids, node.id] : ids.filter((id) => id !== node.id));
    };

    /* ---------- choosing ---------- */

    const allowed = (id: string) => !all.get(id)?.node.disabled;
    const choose = (id: string, how: "one" | "toggle" | "range") => {
        if (selectionMode === "none" || !allowed(id)) return;
        if (selectionMode === "single" || how === "one") {
            anchor.current = id;
            return setChosen([id]);
        }
        if (how === "toggle") {
            anchor.current = id;
            const ids = chosenIds.current;
            return setChosen(ids.includes(id) ? ids.filter((one) => one !== id) : [...ids, id]);
        }
        const from = at.get(anchor.current ?? id) ?? at.get(id)!;
        const to = at.get(id)!;
        setChosen(rows.slice(Math.min(from, to), Math.max(from, to) + 1).map((row) => row.node.id).filter(allowed));
    };

    /* ---------- renaming ---------- */

    const [ownRenaming, setOwnRenaming] = React.useState<string | null>(null);
    const renaming = givenRenaming !== undefined ? givenRenaming : ownRenaming;
    const setRenaming = (id: string | null) => {
        setOwnRenaming(id);
        onRenamingChange?.(id);
    };
    const actions = React.useRef({ done: (_: string, __: string | null) => {} });
    actions.current.done = (id, name) => {
        const before = all.get(id)?.node.label;
        // the focus returns to the row only if it was not taken elsewhere
        const inside = list.current?.contains((list.current.getRootNode() as Document | ShadowRoot).activeElement);
        setRenaming(null);
        const clean = name?.trim();
        if (clean && clean !== before) onRename?.(id, clean);
        if (inside) {
            wantFocus.current = true;
            setCursor(id);
        }
    };
    const done = React.useCallback((id: string, name: string | null) => actions.current.done(id, name), []);

    /* ---------- moving ---------- */

    const [said, setSaid] = React.useState("");
    const inside = (id: string, ids: ReadonlySet<string>) => {
        for (let up: string | null = id; up !== null; up = all.get(up)?.parent ?? null) if (ids.has(up)) return true;
        return false;
    };
    /** The rows that move together when `id` is moved: the chosen ones if it is chosen, without those already inside another. */
    const moving = (id: string) => {
        const ids = chosen.has(id) ? Array.from(chosen).filter((one) => all.has(one) && allowed(one)) : [id];
        const set = new Set(ids);
        return ids.filter((one) => !inside(all.get(one)!.parent ?? "", set)).sort((a, b) => (at.get(a) ?? 0) - (at.get(b) ?? 0));
    };
    const childrenOf = (parent: string | null) => (parent === null ? nodes : all.get(parent)?.node.children ?? []);
    /** `before` is a place among all the children; what is returned counts without the moved ones. */
    const moveTo = (ids: string[], parentId: string | null, before: number): { move: TreeMove; stays: boolean } | null => {
        const set = new Set(ids);
        if (parentId !== null && inside(parentId, set)) return null;
        const siblings = childrenOf(parentId);
        const index = before - siblings.slice(0, before).filter((node) => set.has(node.id)).length;
        const move = { ids, parentId, index };
        // where they are already: a place to put them back, and no move
        const stays = ids.every((id, i) => all.get(id)!.parent === parentId && all.get(id)!.index === index + i);
        return !stays && canMove && !canMove(move) ? null : { move, stays };
    };
    const commitMove = (move: TreeMove, openInto: boolean) => {
        if (move.parentId !== null && openInto) setFolder(all.get(move.parentId)!.node, true);
        onMove?.(move);
        setSaid(words.moved(move.ids.map((id) => all.get(id)!.node.label).join(", "), move.parentId === null ? null : all.get(move.parentId)!.node.label, move.index + 1));
    };
    const moveByKey = (id: string, key: string) => {
        if (!allowed(id)) return;
        const ids = moving(id);
        const first = all.get(ids[0])!;
        const last = all.get(ids[ids.length - 1])!;
        let to: ReturnType<typeof moveTo> = null;
        if (key === "ArrowUp" && first.index > 0) to = moveTo(ids, first.parent, first.index - 1);
        else if (key === "ArrowDown" && last.parent === first.parent && last.index < last.size - 1) to = moveTo(ids, first.parent, last.index + 2);
        else if (key === "ArrowRight") {
            const before = childrenOf(first.parent)[first.index - 1];
            if (before && isFolder(before) && (before.children || !before.hasChildren)) to = moveTo(ids, before.id, before.children?.length ?? 0);
        } else if (key === "ArrowLeft" && first.parent !== null) {
            const parent = all.get(first.parent)!;
            to = moveTo(ids, parent.parent, parent.index + 1);
        }
        if (!to || to.stays) return;
        carried.current = ids;
        commitMove(to.move, true);
        wantFocus.current = true;
        setCursor(id);
    };

    /* ---------- dragging ---------- */

    // what the drag reads is what is drawn now: folders open under it
    const live = React.useRef({ rows, at, open, moving, moveTo, commitMove, setFolder, all });
    live.current = { rows, at, open, moving, moveTo, commitMove, setFolder, all };
    const drag = React.useRef<Drag | null>(null);
    React.useEffect(() => () => drag.current?.stop(), []);
    const dropLine = React.useRef<HTMLSpanElement>(null);
    const dragged = React.useRef(false);
    const [, setDrops] = React.useState(0);

    React.useEffect(() => { if (onMove) void fetchDrag(); }, [!onMove]);
    const startDrag = (event: React.PointerEvent<HTMLDivElement>, row: HTMLElement) => {
        const id = row.dataset.id!;
        if (!allowed(id)) return;
        drag.current?.stop();
        const { pointerId: pointer, clientX: x0, clientY: y0 } = event;
        // had long ago, so this is at once; a press let go before it came is no drag
        let up = false;
        const lifted = () => { up = true; };
        window.addEventListener("pointerup", lifted, { once: true });
        const begin = (found: Awaited<ReturnType<typeof fetchDrag>>) => {
            window.removeEventListener("pointerup", lifted);
            if (!found || up || !row.isConnected) return;
            drag.current = found.beginDrag({
                id, row, pointer, x0, y0, live, list: list.current!, scroller: root.current!, line: dropLine.current!,
                dragged, self: drag, dropped: () => setDrops((n) => n + 1),
            });
        };
        const ready = fetchDrag() as Promise<Awaited<ReturnType<typeof fetchDrag>>> & { value?: Awaited<ReturnType<typeof fetchDrag>> };
        if (ready.value) begin(ready.value);
        else void ready.then(begin);
    };

    // Rows that changed glide from where they were: a folder opened or shut, a move by the keys or the hand.
    const before = React.useRef<ReadonlyMap<string, number>>(new Map());
    const seen = React.useRef<HTMLElement[]>([]);
    const carried = React.useRef<string[]>([]);
    useIsomorphicLayoutEffect(() => {
        const old = seen.current;
        seen.current = list.current ? rowsOf(list.current) : [];
        const changed = before.current !== at;
        const was = before.current;
        before.current = at;
        const session = drag.current;
        if (session?.drawn(changed ? was : null)) return;
        if (!changed || !list.current || !was.size) return;
        const height = ROW;
        const tops = new Map<string, number>();
        for (const node of rowsOf(list.current)) {
            const index = was.get(node.dataset.id!);
            if (index !== undefined) tops.set(node.dataset.id!, index * height + shiftOf(node));
        }
        // rows none of which stood here before are a new list, not a change of this one
        if (!tops.size) return;
        settle(list.current, tops, at, height);
        leave(list.current, old.filter((node) => !at.has(node.dataset.id!)).map((node) => ({ node, index: was.get(node.dataset.id!)! })).filter((one) => one.index !== undefined), height);
        // rows moved by the keys ride over the others on a ground of their own, so two names are never drawn in one place
        for (const node of seen.current) {
            if (!carried.current.includes(node.dataset.id!)) continue;
            node.setAttribute("data-lifted", "");
            window.setTimeout(() => node.removeAttribute("data-lifted"), 160);
        }
        carried.current = [];
    });

    /* ---------- the keyboard and the pointer, heard once for all rows ---------- */

    const typed = React.useRef({ text: "", when: 0 });
    const keys = (event: React.KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event);
        const row = event.target as HTMLElement;
        if (event.defaultPrevented || row.getAttribute("role") !== "treeitem") return;
        const id = row.dataset.id!;
        const i = at.get(id);
        if (i === undefined) return;
        const { node, parent } = rows[i];
        const key = mirrorKey(event.key, direction);
        const many = selectionMode === "multiple";
        const eat = () => event.preventDefault();
        if (event.altKey && onMove && /^Arrow/.test(key)) {
            eat();
            return moveByKey(id, key);
        }
        const step = (to: number) => {
            const next = rows[Math.max(0, Math.min(rows.length - 1, to))].node.id;
            if (event.shiftKey && many) {
                anchor.current ??= id;
                choose(next, "range");
            }
            go(next);
        };
        if (key === "ArrowDown") { eat(); step(i + 1); }
        else if (key === "ArrowUp") { eat(); step(i - 1); }
        else if (key === "Home") { eat(); step(0); }
        else if (key === "End") { eat(); step(rows.length - 1); }
        else if (key === "ArrowRight") {
            eat();
            if (!isFolder(node)) return;
            if (!open.has(id) || failed.has(id)) setFolder(node, true);
            else if (node.children?.length) go(node.children[0].id);
        } else if (key === "ArrowLeft") {
            eat();
            if (isFolder(node) && open.has(id)) setFolder(node, false);
            else if (parent !== null) go(parent);
        } else if (key === "Enter") {
            eat();
            if (isFolder(node)) setFolder(node, !open.has(id));
            if (!many) choose(id, "one");
            if (!node.disabled) onActivate?.(node);
        } else if (key === " " && !(typed.current.text && event.timeStamp - typed.current.when < 700)) {
            eat();
            choose(id, many ? "toggle" : "one");
        } else if (key === "F2" && onRename && !node.disabled) {
            eat();
            setRenaming(id);
        } else if (key.toLowerCase() === "a" && (event.ctrlKey || event.metaKey) && many) {
            eat();
            setChosen(rows.map((r) => r.node.id).filter(allowed));
        } else if (key === "*") {
            eat();
            const ids = childrenOf(parent).filter((one) => isFolder(one) && !open.has(one.id));
            ids.forEach(load);
            setOpen([...openIds.current, ...ids.map((one) => one.id)]);
        } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && !isComposingKey(event)) {
            eat();
            const t = typed.current;
            t.text = (event.timeStamp - t.when < 700 ? t.text : "") + event.key.toLocaleLowerCase();
            t.when = event.timeStamp;
            // one letter pressed again and again goes from one name to the next
            const same = Array.from(t.text).every((c) => c === t.text[0]);
            const find = same ? t.text[0] : t.text;
            for (let k = same ? 1 : 0; k <= rows.length; k++) {
                const next = rows[(i + k) % rows.length].node;
                if (next.label.toLocaleLowerCase().startsWith(find)) return go(next.id);
            }
        }
    };

    const rowFrom = (target: EventTarget) => (target as HTMLElement).closest<HTMLElement>("[role=treeitem]");

    const press = (event: React.MouseEvent<HTMLDivElement>) => {
        onClick?.(event);
        const row = rowFrom(event.target);
        if (event.defaultPrevented || !row || dragged.current || (event.target as HTMLElement).closest("input")) return;
        const id = row.dataset.id!;
        const entry = all.get(id);
        if (!entry) return;
        const { node } = entry;
        go(id);
        if ((event.target as HTMLElement).closest("[data-twist]")) return setFolder(node, !open.has(id) || failed.has(id));
        if ((event.target as HTMLElement).closest("[data-grip]")) return;
        const many = selectionMode === "multiple";
        if (many && (event.metaKey || event.ctrlKey)) return choose(id, "toggle");
        if (many && event.shiftKey) return choose(id, "range");
        // a finger has no Ctrl: each tap adds or takes away
        const native = event.nativeEvent as PointerEvent;
        if (many && native.pointerType && native.pointerType !== "mouse" && !isFolder(node)) return choose(id, "toggle");
        choose(id, "one");
        if (isFolder(node)) setFolder(node, !open.has(id) || failed.has(id));
        if (!node.disabled) onActivate?.(node);
    };

    const rowMenu = (target: HTMLElement) => {
        const id = rowFrom(target)?.dataset.id;
        const node = id === undefined ? undefined : all.get(id)?.node;
        return node ? menu?.(node, chosen.has(node.id) ? Array.from(chosen) : [node.id]) : null;
    };

    /* ---------- drawing ---------- */

    const draw = (row: Flat, i: number) => {
        const { node, depth } = row;
        const isChosen = chosen.has(node.id);
        const joined = (other: Flat | undefined) => isChosen && !!other && other.depth === depth && chosen.has(other.node.id);
        return (
            <Row
                key={node.id}
                node={node}
                depth={depth}
                branches={row.rails}
                position={row.index + 1}
                size={row.size}
                open={open.has(node.id)}
                selected={selectionMode === "none" ? undefined : isChosen}
                stop={node.id === stop}
                joinBefore={joined(rows[i - 1])}
                joinAfter={joined(rows[i + 1])}
                holds={holds.get(node.id) ?? 0}
                loading={loading.has(node.id) && node.children === undefined}
                failed={failed.has(node.id)}
                renaming={renaming === node.id}
                movable={!!onMove && !node.disabled}
                words={wordsKept.current}
                done={done}
            />
        );
    };

    // decided the same way on the server, which has no observer, so that the two draw the same
    // with no height of its own the page scrolls it, and the rows are watched against the window
    const windowed = rows.length >= WINDOW_FROM && (typeof window === "undefined" || typeof IntersectionObserver !== "undefined");
    const tree = (
        <div
            ref={root}
            role="tree"
            aria-multiselectable={selectionMode === "multiple" || undefined}
            data-yunui="tree"
            className={cn("yunui-tree w-full min-w-0 text-start", maxHeight !== undefined && "overflow-y-auto overscroll-contain [overflow-anchor:none] [scrollbar-gutter:stable]", className)}
            style={maxHeight === undefined ? style : { maxHeight, ...style }}
            {...props}
            onKeyDown={keys}
            onClick={press}
            onDoubleClick={(event) => {
                onDoubleClick?.(event);
                const row = rowFrom(event.target);
                if (!onRename || event.defaultPrevented || !row || !(event.target as HTMLElement).closest("[data-name]")) return;
                if (allowed(row.dataset.id!)) setRenaming(row.dataset.id!);
            }}
            onPointerDown={(event) => {
                onPointerDown?.(event);
                const row = rowFrom(event.target);
                if (!onMove || event.defaultPrevented || !row || event.button !== 0 || !event.isPrimary) return;
                const target = event.target as HTMLElement;
                if (target.closest("input, [data-twist]")) return;
                // a finger scrolls the tree; it drags by the grip
                if (event.pointerType === "touch" && !target.closest("[data-grip]")) return;
                if (event.shiftKey || event.metaKey || event.ctrlKey) return;
                // not prevented: the press gives the row the focus itself, without the keyboard's ring
                startDrag(event, row);
            }}
            onFocus={(event) => {
                onFocus?.(event);
                const target = event.target as HTMLElement;
                // a button of a row takes the row along: Tab and the arrows go on from there
                const row = target.getAttribute("role") === "treeitem" ? target : target.closest("[data-actions]") ? rowFrom(target) : null;
                if (row && row.dataset.id !== cursor) setCursor(row.dataset.id!);
            }}
        >
            <div ref={list} role="presentation" className="relative">
                {windowed
                    ? toBlocks(rows).map((block, b) => (
                        <RowBlock key={`${b}:${block.length}`} listRef={maxHeight === undefined ? page : root} count={block.length} estimate={ROW} startShown={b === 0} onShown={ignore}
                            keep={block.some((row) => row.node.id === stop || row.node.id === renaming)}>
                            {() => block.map((row, i) => draw(row, b * WINDOW_BLOCK + i))}
                        </RowBlock>
                    ))
                    : rows.map(draw)}
                {onMove && (
                    <span ref={dropLine} hidden aria-hidden="true" className="yunui-tree-drop">
                        <span className="yunui-tree-drop-through" />
                        <span className="yunui-tree-drop-stem" />
                        <span className="yunui-tree-drop-twig" />
                    </span>
                )}
            </div>
        </div>
    );

    if (rows.length === 0) return <StateMessage size="panel" title={words.empty} className={className} />;
    return (
        <>
            {menu ? <ContextMenu menu={rowMenu} labels={{ menu: words.menu }}>{tree}</ContextMenu> : tree}
            {onMove && <span role="status" className="sr-only">{said}</span>}
        </>
    );
});

const ignore = () => {};
const page = { current: null };
