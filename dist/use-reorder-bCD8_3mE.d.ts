import * as React from 'react';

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
declare function useReorder(options: UseReorderOptions): UseReorder;
interface ReorderLabels {
    /** Read with the handle: how to use it. */
    instructions?: string;
    /** Spoken at each step; `name` is what `name(id)` gave, or empty; `position` counts from 1. */
    pickedUp?: (name: string, position: number, total: number) => string;
    moved?: (name: string, position: number, total: number) => string;
    dropped?: (name: string, position: number, total: number) => string;
    cancelled?: (name: string, position: number, total: number) => string;
}
interface ReorderMove {
    id: string;
    from: number;
    to: number;
}
interface UseReorderOptions {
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
interface ReorderItemProps {
    ref: (node: HTMLElement | null) => void;
    "data-reorder-item": "";
}
interface ReorderHandleProps {
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => void;
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
    onClick: (event: React.MouseEvent<HTMLElement>) => void;
    onBlur: () => void;
    "aria-describedby": string;
    "data-reorder-handle": "";
    style: React.CSSProperties;
}
interface UseReorder {
    item: (id: string) => ReorderItemProps;
    handle: (id: string) => ReorderHandleProps;
    /** Render once, outside the list: the spoken instructions and positions. */
    status: React.ReactNode;
}

export { type ReorderLabels as R, type UseReorder as U, type ReorderMove as a, type ReorderHandleProps as b, type ReorderItemProps as c, type UseReorderOptions as d, useReorder as u };
