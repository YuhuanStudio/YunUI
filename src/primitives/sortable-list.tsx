"use client";

import * as React from "react";
import { GripVertical } from "lucide-react";
import { cn } from "../lib/cn";
import { useReorder, type ReorderLabels, type ReorderMove, type UseReorder } from "../lib/use-reorder";
import { IconAction } from "./parts";
import { StateMessage } from "./state-message";

export interface SortableListLabels extends ReorderLabels {
    /** The handle of a row; `name` is what `getName` gave, or its place in the list. @defaultValue "Move {name}" */
    handle?: (name: string) => string;
    /** A list with no rows. @defaultValue "Nothing to sort" */
    empty?: string;
}

export interface SortableListProps<T> extends Omit<React.HTMLAttributes<HTMLUListElement>, "children" | "onDrop"> {
    /** The rows in their order (controlled). Pair with `onReorder`. */
    items?: readonly T[];
    /** The order to start with, when the list keeps its own. */
    defaultItems?: readonly T[];
    /** A row was dropped somewhere else: here is the new order. */
    onReorder?: (items: T[], move: ReorderMove) => void;
    /** @defaultValue `item.id` */
    getKey?: (item: T) => string;
    /** The words a row is spoken and its handle named by. */
    getName?: (item: T) => string;
    /** False pins a row: it cannot be picked up and no row passes it. */
    canMove?: (item: T) => boolean;
    renderItem: (item: T, index: number) => React.ReactNode;
    /** `rows`: quiet rows. `cards`: each row in its own border. @defaultValue "rows" */
    variant?: "rows" | "cards";
    disabled?: boolean;
    labels?: SortableListLabels;
}

const defaultKey = (item: unknown) => (item as { id: string }).id;

/**
 * A list put in order by dragging a row's handle: mouse, touch, pen and keyboard (Space, arrows, Space; Escape puts it
 * back). Built on `useReorder`, which other lists can use for themselves.
 */
export function SortableList<T>({ items: itemsProp, defaultItems, onReorder, getKey = defaultKey, getName, canMove, renderItem, variant = "rows", disabled = false, labels, className, ...props }: SortableListProps<T>) {
    const [own, setOwn] = React.useState(defaultItems ?? []);
    const items = itemsProp ?? own;
    const keys = items.map(getKey);
    const byKey = new Map(items.map((item, i) => [keys[i], item]));
    const name = (key: string) => {
        const item = byKey.get(key);
        return item === undefined ? "" : getName?.(item) ?? "";
    };
    const reorder: UseReorder = useReorder({
        ids: keys,
        disabled,
        name,
        labels,
        canMove: canMove && ((key) => canMove(byKey.get(key)!)),
        onReorder: (ids, move) => {
            const next = ids.map((key) => byKey.get(key)!);
            if (itemsProp === undefined) setOwn(next);
            onReorder?.(next, move);
        },
    });
    if (!items.length) return <StateMessage size="panel" title={labels?.empty ?? "Nothing to sort"} />;
    const cards = variant === "cards";
    return (
        <>
            <ul data-yunui="sortable-list" className={cn("m-0 flex list-none flex-col p-0", cards ? "gap-2" : "gap-0.5", className)} {...props}>
                {items.map((item, index) => {
                    const key = keys[index];
                    const pinned = canMove?.(item) === false;
                    const spoken = name(key) || String(index + 1);
                    return (
                        <li
                            key={key}
                            {...reorder.item(key)}
                            className={cn(
                                "group/row flex min-h-11 min-w-0 items-center gap-1.5 rounded-xl py-1.5 pl-1.5 pr-3",
                                cards ? "border border-border bg-card" : "hover:bg-hover",
                                "data-[reorder=active]:bg-popover data-[reorder=active]:shadow-raised",
                            )}
                        >
                            {pinned || disabled ? (
                                <span aria-hidden="true" className="size-7 shrink-0" />
                            ) : (
                                <IconAction
                                    size="md"
                                    label={labels?.handle?.(spoken) ?? `Move ${spoken}`}
                                    {...reorder.handle(key)}
                                    className="cursor-grab hit-area active:cursor-grabbing group-data-[reorder=active]/row:text-foreground"
                                >
                                    <GripVertical aria-hidden />
                                </IconAction>
                            )}
                            <div className="min-w-0 flex-1">{renderItem(item, index)}</div>
                        </li>
                    );
                })}
            </ul>
            {reorder.status}
        </>
    );
}
