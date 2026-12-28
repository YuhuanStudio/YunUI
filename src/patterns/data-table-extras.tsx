"use client";

// What DataTable needs only once it is used: the bar of a selection and the resizing of columns. Fetched after the
// table is on the page. Not exported from the package.

import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { MoreHorizontal } from "lucide-react";
import { fetched } from "../chat/fetched";
import { cn } from "../lib/cn";
import { useClientWidth } from "../lib/hooks";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { mirrorKey } from "../lib/roving";
import { Button } from "../primitives/button";
import { DropdownMenu, DropdownMenuTrigger } from "../primitives/dropdown-menu";
import { IconAction, TextAction } from "../primitives/parts";
import type { MoreMenuProps } from "./data-table-menus";

const MoreMenu = fetched<MoreMenuProps>(() => import("./data-table-menus").then((m) => m.MoreMenu));
const warm = () => void import("./data-table-menus").catch(() => {});

const BAR_GAP = 6;
const MORE_WIDTH = 34;

export interface SelectionBarProps {
    count: string;
    clear: () => void;
    actions: MoreMenuProps["actions"];
    text: { clear: string; more: string };
}

/** The bar of a selection, on one line: whole buttons, and the rest behind "more". */
export function SelectionBar({ count, clear, actions, text }: SelectionBarProps) {
    const ref = useRef<HTMLDivElement>(null);
    const width = useClientWidth(ref);
    const [fit, setFit] = useState(actions.length);
    const [open, setOpen] = useState(false);
    const [asked, setAsked] = useState(false);
    useIsomorphicLayoutEffect(() => {
        const el = ref.current;
        if (!el || !width) return;
        const fixed = Array.from(el.querySelectorAll<HTMLElement>("[data-fixed]"), (each) => each.offsetWidth + BAR_GAP).reduce((a, b) => a + b, 0);
        const sizes = Array.from(el.querySelectorAll<HTMLElement>("[data-action]"), (each) => each.offsetWidth + BAR_GAP);
        const all = sizes.reduce((a, b) => a + b, fixed);
        let used = fixed + MORE_WIDTH;
        const some = sizes.findIndex((size) => (used += size) > width);
        setFit(all <= width || some < 0 ? sizes.length : some);
    }, [width, count, actions.map((a) => a.label).join("\u0001")]);
    const rest = actions.slice(fit);
    return (
        <div ref={ref} className="yunui-dt-bar relative flex min-w-0 flex-1 items-center gap-1.5 overflow-clip">
            <span data-fixed className="shrink-0 whitespace-nowrap pl-3 text-ui font-medium tabular-nums text-foreground">{count}</span>
            <span data-fixed className="shrink-0"><TextAction size="md" onClick={clear}>{text.clear}</TextAction></span>
            {actions.map((action, i) => (
                <span key={action.id} data-action className={cn("shrink-0", i >= fit && "invisible absolute start-0 top-0")}>
                    <Button type="button" size="sm" variant={i === 0 ? "secondary" : "ghost"} disabled={action.disabled} onClick={action.run} className={cn("gap-1.5 whitespace-nowrap", action.destructive && "text-error")}>
                        {action.icon}
                        {action.label}
                    </Button>
                </span>
            ))}
            {rest.length > 0 && (
                <DropdownMenu open={open} onOpenChange={(next) => { setOpen(next); if (next) setAsked(true); }}>
                    <DropdownMenuTrigger asChild>
                        <IconAction label={text.more} size="md" onPointerEnter={warm} onFocusCapture={warm}><MoreHorizontal aria-hidden /></IconAction>
                    </DropdownMenuTrigger>
                    {asked && <MoreMenu actions={rest} />}
                </DropdownMenu>
            )}
        </div>
    );
}

/* ---------- resizing ---------- */

const MIN_WIDTH = 80;
const MAX_WIDTH = 800;
const STEP = 16;

interface Sized {
    id: string;
    minWidth?: number;
}

export interface Sizing {
    table: HTMLTableElement;
    /** The widths held now. */
    widths: Record<string, number>;
    /** Room of the columns that are not the host's: the boxes and the menu. */
    extra: number;
    widthOf: (id: string) => number;
    placePins: () => void;
    commit: (widths: Record<string, number>) => void;
}

const clamp = (column: Sized, width: number) => Math.min(MAX_WIDTH, Math.max(column.minWidth ?? MIN_WIDTH, Math.round(width)));

/** Every shown column at the width it has now, so that changing one leaves the others alone. */
function measured({ table, widthOf }: Sizing): Record<string, number> {
    return Object.fromEntries(Array.from(table.querySelectorAll<HTMLElement>("thead th[data-col]"), (th) => [th.dataset.col!, Math.round(th.offsetWidth) || widthOf(th.dataset.col!)]));
}

/** Straight to the table, so that a drag draws nothing again. */
function write({ table, extra, placePins }: Sizing, all: Record<string, number>) {
    table.querySelectorAll<HTMLElement>("col[data-col]").forEach((col) => {
        const width = all[col.dataset.col!];
        if (width) col.style.width = `${width}px`;
    });
    const fill = table.querySelector<HTMLElement>("col[data-fill]");
    if (fill) fill.style.width = "";
    table.setAttribute("data-locked", "true");
    // columns sized by their content are sized by hand from here on
    if (table.hasAttribute("data-fit")) table.style.tableLayout = "fixed";
    table.style.minWidth = `${Object.values(all).reduce((sum, w) => sum + w, extra)}px`;
    placePins();
}

function resizeTo(at: Sizing, column: Sized, width: number, sizes = measured(at)) {
    sizes[column.id] = clamp(column, width);
    write(at, sizes);
    at.commit({ ...at.widths, ...sizes });
}

export function startResize(at: Sizing, column: Sized, event: ReactPointerEvent<HTMLElement>) {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    const handle = event.currentTarget;
    const sizes = measured(at);
    const from = sizes[column.id];
    const x = event.clientX;
    const way = getComputedStyle(handle).direction === "rtl" ? -1 : 1;
    let moved = false;
    handle.setPointerCapture?.(event.pointerId);
    handle.dataset.resizing = "";
    const move = (to: PointerEvent) => {
        moved = moved || Math.abs(to.clientX - x) > 2;
        if (!moved) return;
        sizes[column.id] = clamp(column, from + (to.clientX - x) * way);
        write(at, sizes);
        handle.setAttribute("aria-valuenow", String(sizes[column.id]));
    };
    const end = () => {
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("pointerup", end);
        handle.removeEventListener("pointercancel", end);
        delete handle.dataset.resizing;
        // a press without a drag (half of a double click) leaves the columns free
        if (moved) at.commit({ ...at.widths, ...sizes });
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
}

/** As wide as the widest thing drawn in the column, its heading included. */
export function fitColumn(at: Sizing, column: Sized) {
    const sizes = measured(at);
    const cells = Array.from(at.table.querySelectorAll<HTMLElement>("th[data-col], td[data-col]")).filter((el) => el.dataset.col === column.id);
    const range = document.createRange();
    // narrowed first, so that what stretches to the column does not hold it at its width
    write(at, { ...sizes, [column.id]: 1 });
    const widest = Math.max(0, ...cells.map((cell) => {
        const style = getComputedStyle(cell);
        const inner = cell.querySelector<HTMLElement>("[data-natural]");
        range.selectNodeContents(cell);
        const content = Math.max(inner ? Number(inner.dataset.natural) : 0, range.getBoundingClientRect?.().width ?? 0);
        return content + parseFloat(style.paddingLeft || "0") + parseFloat(style.paddingRight || "0");
    }));
    resizeTo(at, column, widest + 2, sizes);
}

/** Arrows resize (with Shift, faster), Home and End go to the limits, Enter fits. */
export function resizeKey(at: Sizing, column: Sized, handle: HTMLElement, pressed: string, shift: boolean) {
    const key = mirrorKey(pressed, getComputedStyle(handle).direction);
    if (key === "Enter") return fitColumn(at, column);
    const by = shift ? STEP * 4 : STEP;
    const sizes = measured(at);
    const next = key === "ArrowRight" ? sizes[column.id] + by : key === "ArrowLeft" ? sizes[column.id] - by : key === "Home" ? 0 : MAX_WIDTH;
    resizeTo(at, column, next, sizes);
    handle.setAttribute("aria-valuenow", String(clamp(column, next)));
}
