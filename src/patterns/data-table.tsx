"use client";

import {
    Fragment, memo, useCallback, useEffect, useMemo, useRef, useState,
    type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent,
    type HTMLAttributes, type ReactNode, type RefObject,
} from "react";
import { Columns3, MoreHorizontal } from "lucide-react";
import { fetched } from "../chat/fetched";
import { cn } from "../lib/cn";
import { chain } from "../lib/lazy-overlay";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { sameNode, useSteady } from "../lib/unchanged";
import { RowBlock, toBlocks, WINDOW_BLOCK, WINDOW_FROM } from "../lib/windowed-rows";
import { Button } from "../primitives/button";
import { Checkbox } from "../primitives/checkbox";
import { Chip } from "../primitives/chip";
import { ContextMenu } from "../primitives/context-menu";
import { DropdownMenu, DropdownMenuTrigger } from "../primitives/dropdown-menu";
import { IconAction, rowHeadingClass, TextAction } from "../primitives/parts";
import { Skeleton } from "../primitives/skeleton";
import { ScrollFade } from "../primitives/scroll-fade";
import { StateMessage } from "../primitives/state-message";
import { Table, TableCell, TableHead, TableHeader } from "../primitives/table";
import { TextShimmer } from "../primitives/text-shimmer";
import type { EditFieldProps } from "./data-table-edit";
import type { ColumnGroupProps } from "./data-table-group";
import type { ColumnMenuProps } from "./data-table-menus";
import { fitColumn, resizeKey, SelectionBar, startResize, type Sizing } from "./data-table-extras";

export type DataTableSort = { column: string; direction: "asc" | "desc" } | null;

/** What a cell is doing: there, being worked out, or failed (with the reason, if there is one). */
export type DataTableCellState = "ready" | "pending" | "error" | { error: ReactNode };

export interface DataTableColumn<Row> {
    /** Stable name of the column: what sorting, hiding, pinning and widths refer to. */
    id: string;
    header: ReactNode;
    /** Plain words for the column, for the column menu, card labels and assistive technology. @defaultValue `header` when it is a string, else `id` */
    label?: string;
    cell: (row: Row) => ReactNode;
    /** Glyph before the heading. */
    icon?: ReactNode;
    align?: "left" | "right" | "center";
    /**
     * Width in px, or `"content"`: as wide as its widest value and heading, never cut. Columns without one share the
     * room that is left. A content column is not resized by hand. In a windowed table (from 100 rows) it is measured
     * from the rows drawn so far and only grows.
     */
    width?: number | "content";
    /** Left out while the table itself is narrower than this, in px. Ignored while rows are cards. */
    hideBelow?: number;
    /**
     * Narrowest it can be resized to; beside `width: "content"` columns, the least a column without a width keeps.
     * @defaultValue 80 to resize, 160 beside content columns
     */
    minWidth?: number;
    /** The heading sorts by this column. */
    sortable?: boolean;
    /** What the column sorts by when the table sorts itself. @defaultValue `row[id]` */
    sortValue?: (row: Row) => string | number | boolean | Date | null | undefined;
    /** Can be pinned from the column menu. @defaultValue true */
    pinnable?: boolean;
    /** Can be hidden from the column menu. @defaultValue true */
    hideable?: boolean;
    /** @defaultValue true, false for a `width: "content"` column */
    resizable?: boolean;
    /** The whole column is being worked out: every cell whose `state` says nothing is pending. */
    pending?: boolean;
    /** What this row's cell is doing. */
    state?: (row: Row) => DataTableCellState | undefined;
    /**
     * Where the value stands when rows are cards (`responsive`, narrow screens): the name of the row, at the end of
     * its first line, on a line of its own, in the quiet line of facts, on a line with its label, or nowhere.
     * @defaultValue "title" for the first column, "field" for the rest
     */
    card?: "title" | "aside" | "line" | "meta" | "field" | "none";
    /** What a card reads instead of `cell`, such as "6 seats" where the column head said "Seats". */
    cardCell?: (row: Row) => ReactNode;
    /**
     * The cell can be changed in place: a double press, or Enter on it, opens a field. `cell` should draw plain
     * content here, since all of it is the button that opens the field.
     */
    edit?: DataTableEdit<Row>;
}

/** How a column's cells are changed in place. */
export interface DataTableEdit<Row> {
    /** What the field opens with. */
    value: (row: Row) => string;
    /**
     * Asked on Enter, or as the field loses the focus, when the value was changed. While a promise is pending the field
     * stays, dimmed; a rejected one keeps it open and says the error's message.
     */
    onCommit: (row: Row, next: string) => void | Promise<void>;
    /** @defaultValue "text" */
    type?: "text" | "number";
    /** Why `next` will not do, or `null`. */
    validate?: (next: string) => string | null;
    /** Name of the field. @defaultValue the column's `label` */
    label?: string;
}

/** Height of a row in px, or one by the width of the table itself: `sm` from 640px, `md` from 768, `lg` from 1024. */
export type DataTableRowHeight = number | { base: number; sm?: number; md?: number; lg?: number };

export interface DataTableAction {
    id: string;
    label: string;
    icon?: ReactNode;
    disabled?: boolean;
    /** It cannot be undone: written in the error colour. */
    destructive?: boolean;
    onSelect: (ids: string[], clear: () => void) => void;
}

export interface DataTableFilter<Row> {
    id: string;
    label: ReactNode;
    /** Colour of the dot before the label. */
    tone?: "neutral" | "success" | "warning" | "error" | "info";
    /** Which rows it keeps. Without it (and without the host filtering) it keeps all. */
    match?: (row: Row) => boolean;
    /** @defaultValue the number of rows `match` keeps */
    count?: number;
}

export interface DataTableLabels {
    selectAll?: string;
    selectRow?: (name: string) => string;
    selected?: (count: number) => string;
    clear?: string;
    more?: string;
    filters?: string;
    columns?: string;
    shownColumns?: string;
    pinnedColumns?: string;
    sortBy?: string;
    resetColumns?: string;
    resizeColumn?: (column: string) => string;
    rowActions?: (name: string) => string;
    /** Names the field of an editable cell, and the cell that opens it (before its value). */
    editCell?: (column: string, row: string) => string;
    /** A commit that was refused without a message. */
    editFailed?: string;
    loading?: string;
    empty?: string;
    emptyDescription?: string;
    noResults?: string;
    noResultsDescription?: string;
    error?: string;
    retry?: string;
    pending?: string;
    failed?: string;
    moreScroll?: string;
}

export interface DataTableProps<Row> {
    columns: DataTableColumn<Row>[];
    /**
     * `null` is an empty slot: it keeps the height of a row, the keyboard skips it and screen readers do not see it.
     * Sorting and filtering leave it where it is.
     */
    rows: (Row | null)[];
    /**
     * Height of every row in px, empty slots included. Content taller than it still makes its row grow. An object goes
     * by the width of the table's own container; a server and the first draw use `base`.
     * @defaultValue 40
     */
    rowHeight?: DataTableRowHeight;
    /**
     * A heading between rows: asked for every row with the row before it (`null` for the first), in the order drawn.
     * Whatever it gives back, other than `null`, stands over that row across all columns. It is not a row of the data:
     * not chosen, not counted, and the keyboard passes it.
     */
    divider?: (row: Row, previous: Row | null) => ReactNode | null;
    /**
     * Attributes for a row, such as a `data-*` state the host styles. Classes and styles are added to the table's
     * own, and `onClick` runs before `onRowClick` (`preventDefault` stops it).
     */
    rowProps?: (row: Row) => HTMLAttributes<HTMLTableRowElement> & Record<`data-${string}`, unknown>;
    /** A stable name for a row. @defaultValue `row.id` */
    rowId?: (row: Row) => string;
    /** Words that name a row to assistive technology. @defaultValue the row's id */
    rowLabel?: (row: Row) => string;
    /** Accessible name of the table. */
    label?: string;

    /** `null` is unsorted. Pass with `onSortChange` to hold it. */
    sort?: DataTableSort;
    defaultSort?: DataTableSort;
    onSortChange?: (sort: DataTableSort) => void;
    /** The host orders the rows (server-side sorting): the table only shows which column is sorted. */
    manualSort?: boolean;

    /** Rows can be chosen. A function says which. */
    selectable?: boolean | ((row: Row) => boolean);
    selected?: string[];
    defaultSelected?: string[];
    onSelectedChange?: (ids: string[]) => void;
    /** What can be done with the chosen rows. What does not fit on the bar goes into its "more" menu. */
    bulkActions?: DataTableAction[];
    /**
     * Who draws the bar of a selection. With `"none"` the table draws none, leaves no room for one and does not read
     * out the count: draw your own (an `ActionBar` with `selection`) from `selected` and `onSelectedChange`.
     * @defaultValue "own"
     */
    bulkBar?: "own" | "none";
    /** The id of the row that is open or current, such as the one a side panel shows: the line marks it. */
    activeRow?: string;
    /** A hairline between rows, for dense figures that would run together. @defaultValue false */
    lines?: boolean;

    filters?: DataTableFilter<Row>[];
    filter?: string;
    defaultFilter?: string;
    onFilterChange?: (id: string) => void;
    /** The host has narrowed `rows` itself (a search field), so having none means no match, not an empty table. */
    filtered?: boolean;

    hiddenColumns?: string[];
    defaultHiddenColumns?: string[];
    onHiddenColumnsChange?: (ids: string[]) => void;
    /** Columns held at the left while scrolling sideways. @defaultValue the first column */
    pinnedColumns?: string[];
    defaultPinnedColumns?: string[];
    onPinnedColumnsChange?: (ids: string[]) => void;
    /** Widths set by resizing, in px by column id. */
    columnWidths?: Record<string, number>;
    defaultColumnWidths?: Record<string, number>;
    onColumnWidthsChange?: (widths: Record<string, number>) => void;
    /**
     * Tables on one page with the same name give their columns of the same `id` one width, that of the widest contents.
     * A column with a number for `width`, or one the reader has resized here, keeps its own. Ignored while rows are
     * cards.
     */
    columnGroup?: string;
    /** The menu that shows, hides and pins columns. @defaultValue true */
    columnMenu?: boolean;
    /** Host controls at the start of the toolbar, such as a search field. */
    toolbar?: ReactNode;

    onRowClick?: (row: Row) => void;
    /** With `rowMenu`, the same rows also come on a right press, a held finger or Shift+F10. @defaultValue true */
    rowContextMenu?: boolean;
    /** Items of the menu at the end of a row (`DropdownMenuItem`s). Asked for when the menu opens. */
    rowMenu?: (row: Row) => ReactNode;
    /** A cell in the error state gets a retry button. */
    onRetryCell?: (rowId: string, columnId: string) => void;

    loading?: boolean;
    /** @defaultValue 5 */
    loadingRows?: number;
    error?: ReactNode | boolean;
    onRetry?: () => void;
    /** What stands in place of the rows when there are none. */
    emptyState?: ReactNode;
    /** Under the rows, inside the frame: paging, totals. */
    footer?: ReactNode;

    /** Height of the scrolling area (a number is px). The header then stays at its top. */
    maxHeight?: number | string;
    /** Rows become labelled cards on narrow screens, as `Table responsive`. */
    responsive?: boolean;
    /** Draw only the rows near the screen. @defaultValue true from 100 rows */
    virtualize?: boolean;
    labels?: DataTableLabels;
    className?: string;
}

const collator = typeof Intl !== "undefined" ? new Intl.Collator(undefined, { numeric: true, sensitivity: "base" }) : undefined;

/** The next of none, ascending, descending. */
export function nextSort(sort: DataTableSort, column: string): DataTableSort {
    if (sort?.column !== column) return { column, direction: "asc" };
    return sort.direction === "asc" ? { column, direction: "desc" } : null;
}

/** Rows in the order a sort asks for; rows without a value come last either way. A `null` slot stays where it is. */
export function sortRows<Row, Slot extends Row | null = Row>(rows: Slot[], columns: DataTableColumn<Row>[], sort: DataTableSort): Slot[] {
    const column = sort && columns.find((c) => c.id === sort.column);
    if (!column) return rows;
    if (rows.some((row) => row === null)) {
        const ordered = sortRows(rows.filter((row) => row !== null), columns, sort);
        let next = 0;
        return rows.map((row) => (row === null ? row : ordered[next++]));
    }
    const value = column.sortValue ?? ((row: Row) => (row as Record<string, unknown>)[column.id] as string | number | undefined);
    const way = sort.direction === "asc" ? 1 : -1;
    return (rows as (Slot & Row)[])
        .map((row) => {
            const v = value(row);
            return [row, v instanceof Date ? v.getTime() : typeof v === "boolean" ? Number(v) : v] as const;
        })
        .sort(([, a], [, b]) => {
            const noA = a === null || a === undefined || a === "";
            const noB = b === null || b === undefined || b === "";
            if (noA || noB) return Number(noA) - Number(noB);
            if (typeof a === "number" && typeof b === "number") return (a - b) * way;
            return (collator ? collator.compare(String(a), String(b)) : String(a).localeCompare(String(b))) * way;
        })
        .map(([row]) => row);
}

const ColumnGroup = fetched<ColumnGroupProps>(() => import("./data-table-group").then((m) => m.ColumnGroup));
const menus = () => import("./data-table-menus");
const ColumnMenu = fetched<ColumnMenuProps>(() => menus().then((m) => m.ColumnMenu));
const RowMenu = fetched<{ name: string; render: () => ReactNode }>(() => menus().then((m) => m.RowMenu));
/** Asked for when its trigger is pointed at or focused, so that it is there by the press. */
const warm = () => void menus().catch(() => {});

const LABELS: Required<DataTableLabels> = {
    selectAll: "Select all rows",
    selectRow: (name) => `Select ${name}`,
    selected: (count) => `${count} selected`,
    clear: "Clear",
    more: "More actions",
    filters: "Filter rows",
    columns: "Columns",
    shownColumns: "Show columns",
    pinnedColumns: "Pin to the left",
    sortBy: "Sort by",
    resetColumns: "Reset columns",
    resizeColumn: (column) => `Resize ${column} column`,
    rowActions: (name) => `Actions for ${name}`,
    editCell: (column, row) => `Edit ${column} of ${row}`,
    editFailed: "Could not save",
    loading: "Loading rows",
    empty: "No rows yet",
    emptyDescription: "",
    noResults: "No matching rows",
    noResultsDescription: "",
    error: "The table could not be loaded",
    retry: "Retry",
    pending: "Working",
    failed: "Failed",
    moreScroll: "Table, scrollable",
};

const NO_WIDTHS: Record<string, number> = {};
const SELECT_WIDTH = 40;
const MENU_WIDTH = 44;
const WIDTH = 180;
/** Height of one row, assumed for those not yet drawn. */
const ROW_HEIGHT = 41;

const DOTS = { neutral: "bg-muted-foreground", success: "bg-(--success)", warning: "bg-(--warning)", error: "bg-(--error)", info: "bg-(--info)" } as const;
const INTERACTIVE = "a,button,input,select,textarea,label,[role=checkbox],[role=menu],[role=menuitem],[data-row-stop]";

const plainLabel = <Row,>(column: DataTableColumn<Row>) => column.label ?? (typeof column.header === "string" ? column.header : column.id);
const defaultId = (row: unknown) => String((row as { id: unknown }).id);
/** A value the host holds, or one kept here. */
function useHeld<T>(held: T | undefined, initial: () => T, onChange?: (next: T) => void): [T, (next: T) => void] {
    const [own, setOwn] = useState(initial);
    const value = held === undefined ? own : held;
    return [value, (next: T) => {
        if (held === undefined) setOwn(next);
        onChange?.(next);
    }];
}

const loadField = () => import("./data-table-edit").then((m) => m.EditField);
const EditField = fetched<EditFieldProps>(loadField);
const warmField = () => void loadField().catch(() => {});

/** An editable cell at rest: its content as a button. The field lies over it, so that the row keeps its height. */
function EditCell<Row>({ row, edit, field, name, end, actions, children }: { row: Row; edit: DataTableEdit<Row>; field: string; name: string; end: boolean; actions: RefObject<Actions<Row>>; children: ReactNode }) {
    const [open, setOpen] = useState(false);
    const button = useRef<HTMLButtonElement>(null);
    const pressed = useRef(0);
    // the focus goes back in the same commit that shows the button again: a frame later it could take it from a new field
    const back = useRef(false);
    useIsomorphicLayoutEffect(() => {
        if (open || !back.current) return;
        back.current = false;
        button.current?.focus();
    }, [open]);
    const value = edit.value(row);
    const words = actions.current.editName(field, name);
    return (
        <span className="relative block">
            <button
                ref={button}
                type="button"
                data-row-stop
                aria-label={`${words}: ${value}`}
                className={cn("-mx-1.5 block min-h-7 w-[calc(100%+0.75rem)] touch-manipulation truncate rounded-full px-1.5 [text-align:inherit] hover:bg-hover focus-ring-inset", open && "invisible")}
                onPointerEnter={warmField}
                onFocus={warmField}
                onClick={(event) => {
                    // Enter and Space press with no count; two taps do not always make a double click
                    if (event.detail === 0 || event.timeStamp - pressed.current < 400) setOpen(true);
                    pressed.current = event.timeStamp;
                }}
                onDoubleClick={() => setOpen(true)}
            >
                {children}
            </button>
            {open && (
                <EditField
                    value={value}
                    type={edit.type ?? "text"}
                    name={words}
                    end={end}
                    failed={actions.current.editFailed}
                    validate={edit.validate}
                    onCommit={(next) => edit.onCommit(row, next)}
                    onDone={(refocus) => {
                        back.current = refocus;
                        setOpen(false);
                    }}
                />
            )}
        </span>
    );
}

/** What rows and headings call. One object for the life of the table, so it is never a reason to draw a row again. */
interface Actions<Row> {
    select: (id: string) => void;
    click: (row: Row) => void;
    retry: (id: string, column: string) => void;
    menu: (row: Row) => ReactNode;
    editName: (column: string, row: string) => string;
    editFailed: string;
    shift: boolean;
}

interface RowProps<Row> {
    row: Row;
    id: string;
    name: string;
    /** Place in the whole table, counted from 1 with the header. */
    index: number;
    columns: DataTableColumn<Row>[];
    pins: number;
    actions: RefObject<Actions<Row>>;
    /** `null` where no row can be chosen, `false`/`true` otherwise; `"off"` for a row that cannot. */
    selected: boolean | "off" | null;
    active: boolean;
    clickable: boolean;
    hasMenu: boolean;
    retryable: boolean;
    cards: boolean;
    selectText: string;
    menuText: string;
    pendingText: string;
    failedText: string;
    retryText: string;
    /** What `rowProps` gave for this row. */
    more?: ReturnType<NonNullable<DataTableProps<Row>["rowProps"]>>;
    /** Columns are sized by what is in them. */
    fit: boolean;
}

const pinStyle = (index: number, pins: number) => (index < pins ? { insetInlineStart: `var(--dt-pin-${index}, 0px)` } : undefined);
const alignClass = { left: "text-left", right: "text-right tabular-nums", center: "text-center" } as const;
const cellClass = "yunui-dt-cell h-(--dt-row,2.5rem) overflow-hidden text-ellipsis whitespace-nowrap px-3 py-1.5";

/** A row's menu: its trigger now, what is in it when it is first opened. */
function Kebab<Row>({ row, name, label, actions }: { row: Row; name: string; label: string; actions: RefObject<Actions<Row>> }) {
    const [open, setOpen] = useState(false);
    const [asked, setAsked] = useState(false);
    return (
        <DropdownMenu open={open} onOpenChange={(next) => { setOpen(next); if (next) setAsked(true); }}>
            <DropdownMenuTrigger asChild>
                <IconAction label={label} size="md" onPointerEnter={warm} onFocusCapture={warm}><MoreHorizontal aria-hidden /></IconAction>
            </DropdownMenuTrigger>
            {asked && <RowMenu name={name} render={() => actions.current.menu(row)} />}
        </DropdownMenu>
    );
}

function DataRowImpl<Row>({ row, id, name, index, columns, pins, actions, selected, active, clickable, hasMenu, retryable, cards, selectText, menuText, pendingText, failedText, retryText, more, fit }: RowProps<Row>) {
    // The host's renderers are asked only when the row or the columns are new. What they give back is compared, so a
    // host that writes its columns inline changes nothing here unless what would be seen or done has changed.
    const made = useMemo(() => {
        // the quiet facts of a card, gathered in one cell beside the columns: the dots between them belong to one line
        const facts: ReactNode[] = [];
        const drawn = columns.map((column, i) => {
        const state = column.state?.(row) ?? (column.pending ? "pending" : "ready");
        const failed = state === "error" || typeof state === "object";
        const place = column.card ?? "field";
        const edit = state === "ready" ? column.edit : undefined;
        const editable = (node: ReactNode) => (edit ? <EditCell row={row} edit={edit} field={edit.label ?? plainLabel(column)} name={name} end={column.align === "right"} actions={actions}>{node}</EditCell> : node);
        const value = state === "pending" ? (
            <TextShimmer text={pendingText} className="text-xs" />
        ) : failed ? (
            <span className="inline-flex max-w-full items-center gap-1.5 text-xs text-soft">
                <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-(--error)" />
                <span className="truncate">{typeof state === "object" ? state.error : failedText}</span>
                {retryable && <TextAction onClick={() => actions.current.retry(id, column.id)}>{retryText}</TextAction>}
            </span>
        ) : (
            column.cell(row)
        );
        if (cards && place === "meta") facts.push(<span key={column.id} className="yunui-dt-fact">{editable(state === "ready" && column.cardCell ? column.cardCell(row) : value)}</span>);
        return (
            <TableCell
                key={column.id}
                data-col={column.id}
                data-place={cards ? place : undefined}
                data-label={cards && place === "field" ? plainLabel(column) : undefined}
                aria-busy={state === "pending" || undefined}
                className={cn(cellClass, fit && column.width !== "content" && "yunui-dt-cut", alignClass[column.align ?? "left"], i < pins && "yunui-dt-pin", i === pins - 1 && "yunui-dt-pin-last", !hasMenu && i === columns.length - 1 && "yunui-dt-end")}
                style={pinStyle(i, pins)}
            >
                {editable(cards && place !== "meta" && column.cardCell && state === "ready" ? (
                    <>
                        <span className="yunui-dt-wide">{value}</span>
                        <span className="yunui-dt-narrow">{column.cardCell(row)}</span>
                    </>
                ) : value)}
            </TableCell>
        );
        });
        if (facts.length) drawn.push(<td key="\u0000facts" className="yunui-dt-cell yunui-dt-facts"><div className="yunui-dt-factline">{facts}</div></td>);
        return drawn;
    }, [row, id, columns, pins, actions, hasMenu, retryable, cards, pendingText, failedText, retryText, fit, name, menuText]);
    const cells = useSteady(made);

    return (
        // a plain row: the fill, the corners and the focus frame are the cells' (yunui.css)
        <tr
            {...more}
            data-row={id}
            aria-rowindex={index}
            data-state={selected === true ? "selected" : (more?.["data-state"] as string | undefined)}
            data-active={active || undefined}
            aria-current={active || undefined}
            tabIndex={clickable ? -1 : more?.tabIndex}
            onClick={clickable ? chain(more?.onClick, (event: ReactMouseEvent<HTMLTableRowElement>) => {
                const target = event.target as Element;
                // a press in a menu drawn elsewhere on the page arrives here too
                if (!event.currentTarget.contains(target) || target.closest(INTERACTIVE) || window.getSelection()?.toString()) return;
                actions.current.click(row);
            }) : more?.onClick}
            data-answers={clickable || hasMenu || selected !== null || undefined}
            className={cn("yunui-dt-row", clickable && "cursor-pointer", more?.className)}
        >
            {selected !== null && (
                <TableCell
                    className={cn(cellClass, "yunui-dt-select select-none [&:has([role=checkbox])]:pr-3", pins > 0 && "yunui-dt-pin")}
                    style={pins > 0 ? { insetInlineStart: 0 } : undefined}
                    onClickCapture={(event: ReactMouseEvent) => { actions.current.shift = event.shiftKey; }}
                >
                    <Checkbox className="align-middle" aria-label={selectText} checked={selected === true} disabled={selected === "off"} onCheckedChange={() => actions.current.select(id)} />
                </TableCell>
            )}
            {cells}
            <td aria-hidden="true" className="yunui-dt-cell yunui-dt-fill" />
            {hasMenu && (
                <TableCell className={cn(cellClass, "yunui-dt-menu px-2 text-right")}>
                    <Kebab row={row} name={name} label={menuText} actions={actions} />
                </TableCell>
            )}
        </tr>
    );
}

// `rowProps` makes a new object on every call, so that one is compared by what it says.
const DataRow = memo(DataRowImpl, (before, after) =>
    (Object.keys(after) as (keyof typeof after)[]).every((key) => (key === "more" ? sameNode(before.more, after.more) : Object.is(before[key], after[key]))),
) as typeof DataRowImpl;

/** The width up to which `responsive` rows are cards, as in yunui.css. */
const CARDS = "(max-width: 768px)";

/** The columns a table this narrow leaves out. It is state only as that set changes, so resizing draws nothing else. */
function useTooNarrow<Row>(ref: RefObject<HTMLElement | null>, columns: DataTableColumn<Row>[], responsive: boolean) {
    const [out, setOut] = useState("");
    const limits = columns.filter((c) => c.hideBelow !== undefined);
    const key = limits.map((c) => `${c.id}\u0001${c.hideBelow}`).join("\u0001");
    useIsomorphicLayoutEffect(() => {
        const el = ref.current;
        if (!el || !key) return setOut("");
        const measure = () => {
            const width = el.clientWidth;
            const all = !width || (responsive && !!window.matchMedia?.(CARDS).matches);
            setOut(all ? "" : limits.filter((c) => width < c.hideBelow!).map((c) => c.id).join("\u0001"));
        };
        measure();
        if (typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        return () => observer.disconnect();
    }, [key, responsive]); // eslint-disable-line react-hooks/exhaustive-deps
    return out;
}

const STEPS = [["lg", 1024], ["md", 768], ["sm", 640]] as const;

/** The height for a table as wide as this one. State only as it changes, so resizing draws nothing else. */
function useRowHeight(ref: RefObject<HTMLElement | null>, rowHeight: DataTableRowHeight | undefined) {
    const by = typeof rowHeight === "object" ? rowHeight : undefined;
    const [px, setPx] = useState(by?.base);
    const key = by ? `${by.base} ${by.sm} ${by.md} ${by.lg}` : "";
    useIsomorphicLayoutEffect(() => {
        const el = ref.current;
        if (!el || !by) return;
        const measure = () => {
            const width = el.clientWidth;
            // each step stands on the ones below it, as `sm:`, `md:` and `lg:` do
            setPx(STEPS.reduce<number | undefined>((found, [name, from]) => found ?? (width >= from ? by[name] : undefined), undefined) ?? by.base);
        };
        measure();
        if (typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        return () => observer.disconnect();
    }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
    return by ? px : (rowHeight as number | undefined);
}

/**
 * A table of records: sorting, choosing rows, filter chips, columns that can be resized, pinned and hidden, and cells
 * that are still being worked out. For a few rows that only need to be read, use `Table`.
 */
export function DataTable<Row>(props: DataTableProps<Row>) {
    const {
        columns, rows, rowId = defaultId as (row: Row) => string, rowLabel, label, manualSort, selectable = false,
        bulkActions, activeRow, lines = false, filters, filtered, columnMenu = true, toolbar, onRowClick, rowMenu, rowContextMenu = true, onRetryCell, loading = false,
        loadingRows = 5, error, onRetry, emptyState, footer, maxHeight, responsive = false, virtualize, className, rowProps, divider,
        bulkBar = "own", columnGroup,
    } = props;
    const text = { ...LABELS, ...props.labels };

    const [sort, setSort] = useHeld<DataTableSort>(props.sort, () => props.defaultSort ?? null, props.onSortChange);
    const [selectedIds, setSelectedIds] = useHeld<string[]>(props.selected, () => props.defaultSelected ?? [], props.onSelectedChange);
    const [filterId, setFilterId] = useHeld<string>(props.filter, () => props.defaultFilter ?? filters?.[0]?.id ?? "", props.onFilterChange);
    const [hidden, setHidden] = useHeld<string[]>(props.hiddenColumns, () => props.defaultHiddenColumns ?? [], props.onHiddenColumnsChange);
    const [pinned, setPinned] = useHeld<string[]>(props.pinnedColumns, () => props.defaultPinnedColumns ?? (columns[0] ? [columns[0].id] : []), props.onPinnedColumnsChange);
    const [ownWidths, setWidths] = useHeld<Record<string, number>>(props.columnWidths, () => props.defaultColumnWidths ?? {}, props.onColumnWidthsChange);
    // what the group gives; a width set here by hand wins over it
    const [grouped, setGrouped] = useState<Record<string, number>>(NO_WIDTHS);
    const widths = useMemo(() => (columnGroup ? { ...grouped, ...ownWidths } : ownWidths), [columnGroup, grouped, ownWidths]);
    const group = useCallback((next: Record<string, number>) => setGrouped((now) => (sameNode(now, next) ? now : next)), []);

    // pinned columns come first, in their own order; the rest keep the host's
    const hiddenKey = hidden.join("\u0001");
    const pinnedKey = pinned.join("\u0001");
    const rootRef = useRef<HTMLDivElement>(null);
    const narrow = useTooNarrow(rootRef, columns, responsive);
    const rowHeight = useRowHeight(rootRef, props.rowHeight);
    const [shown, pins] = useMemo(() => {
        const out = narrow.split("\u0001");
        const visible = columns.filter((c) => !hidden.includes(c.id) && !out.includes(c.id));
        const held = visible.filter((c) => pinned.includes(c.id));
        return [[...held, ...visible.filter((c) => !pinned.includes(c.id))], held.length] as [DataTableColumn<Row>[], number];
    }, [columns, hiddenKey, pinnedKey, narrow]); // eslint-disable-line react-hooks/exhaustive-deps

    const activeFilter = filters?.find((f) => f.id === filterId);
    const match = activeFilter?.match;
    const found = match ? rows.filter((row) => row === null || match(row)) : rows;
    // slots alone are not a match
    const kept = match && found.every((row) => row === null) && rows.some((row) => row !== null) ? [] : found;
    // Choosing a row must not sort a thousand of them again.
    const sorted = useMemo(
        () => (manualSort ? kept : sortRows(kept, columns, sort)),
        [rows, filterId, columns, sort?.column, sort?.direction, manualSort], // eslint-disable-line react-hooks/exhaustive-deps
    );
    const ids = sorted.map((row, at) => (row === null ? `\u0000slot-${at}` : rowId(row)));
    // a screen reader counts the records, not the slots between them
    let records = 0;
    const places = sorted.map((row) => (row === null ? records : ++records));
    let last: Row | null = null;
    const headings = divider && sorted.map((row) => {
        if (row === null) return null;
        const heading = divider(row, last);
        last = row;
        return heading;
    });

    const chosen = new Set(selectedIds);
    const can = (row: Row | null) => row !== null && (typeof selectable === "function" ? selectable(row) : selectable);
    const selects = selectable !== false;
    const pickable = selects ? ids.filter((_, i) => can(sorted[i])) : [];
    const on = pickable.filter((id) => chosen.has(id)).length;
    const all = on > 0 && on === pickable.length ? true : on > 0 ? "indeterminate" : false;
    const toggleAll = () => {
        const next = new Set(chosen);
        for (const id of pickable) {
            if (all === true) next.delete(id);
            else next.add(id);
        }
        setSelectedIds([...next]);
    };
    const clear = () => {
        setSelectedIds([]);
        // the bar that held the focus is about to go
        requestAnimationFrame(() => tableRef.current?.querySelector<HTMLElement>("thead [role=checkbox]")?.focus());
    };

    const [menuOpen, setMenuOpen] = useState(false);
    const [menuAsked, setMenuAsked] = useState(false);
    // the chosen chip stays in sight in its row; only that row is scrolled, never the page
    const chipsRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const strip = chipsRef.current;
        const chip = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
        if (!strip || !chip) return;
        const room = strip.getBoundingClientRect();
        const at = chip.getBoundingClientRect();
        // past the fade at the end
        const past = at.right - room.right + 24;
        // clear of the fade at the start too
        if (at.left < room.left + (strip.scrollLeft ? 24 : 0)) strip.scrollLeft += at.left - room.left - 24;
        else if (past > 24 || (past > 0 && strip.scrollLeft + strip.clientWidth < strip.scrollWidth)) strip.scrollLeft += past;
    }, [filterId]);
    const anchor = useRef<string | null>(null);
    const actions = useRef<Actions<Row>>({ shift: false } as Actions<Row>);
    actions.current.select = (id) => {
        const next = new Set(chosen);
        const value = !next.has(id);
        const from = actions.current.shift && anchor.current !== null ? ids.indexOf(anchor.current) : -1;
        const to = ids.indexOf(id);
        const run = from < 0 || to < 0 ? [id] : ids.slice(Math.min(from, to), Math.max(from, to) + 1);
        const allowed = new Set(pickable);
        for (const each of run) {
            if (!allowed.has(each)) continue;
            if (value) next.add(each);
            else next.delete(each);
        }
        anchor.current = id;
        actions.current.shift = false;
        setSelectedIds([...next]);
    };
    actions.current.click = (row) => onRowClick?.(row);
    actions.current.retry = (id, column) => onRetryCell?.(id, column);
    actions.current.menu = (row) => rowMenu?.(row);
    actions.current.editName = text.editCell;
    actions.current.editFailed = text.editFailed;

    /* ---------- widths and pins, written straight to the table ---------- */

    const tableRef = useRef<HTMLTableElement | null>(null);
    const scrollRef = useRef<HTMLElement | null>(null);
    const locked = shown.length > 0 && shown.some((c) => widths[c.id] !== undefined);
    const widthOf = (column: DataTableColumn<Row>) => widths[column.id] ?? (typeof column.width === "number" ? column.width : undefined);
    // Columns sized by their content need the browser's own table layout; widths set by hand take the fixed one back.
    const fit = !locked && shown.some((c) => c.width === "content");
    const shares = fit ? shown.filter((c) => c.width === undefined).length : 0;
    const extra = (selects ? SELECT_WIDTH : 0) + (rowMenu ? MENU_WIDTH : 0);
    const total = shown.reduce((sum, c) => sum + (widthOf(c) ?? WIDTH), extra);

    const heads = () => Array.from(tableRef.current?.querySelectorAll<HTMLElement>("thead th[data-col]") ?? []);

    const placePins = useRef(() => {});
    placePins.current = () => {
        const table = tableRef.current;
        if (!table) return;
        const found = heads().slice(0, pins);
        let left = selects ? SELECT_WIDTH : 0;
        const offsets = found.map((th) => {
            const at = left;
            left += th.offsetWidth;
            return at;
        });
        offsets.forEach((at, i) => table.style.setProperty(`--dt-pin-${i}`, `${at}px`));
        // on a narrow screen pinned columns would leave nothing to scroll to
        const room = table.parentElement?.clientWidth ?? 0;
        table.toggleAttribute("data-unpinned", room > 0 && left > room * 0.66);
    };
    useIsomorphicLayoutEffect(() => placePins.current(), [shown, pins, selects, locked, widths]);

    // A windowed table measures the rows it has, so a content column would change width as they come and go. Each
    // one is held at the widest it has been: read once as a block of rows arrives, not as the table scrolls.
    const frame = useRef(0);
    const hold = () => {
        cancelAnimationFrame(frame.current);
        frame.current = requestAnimationFrame(() => {
            const found = heads().filter((th) => th.hasAttribute("data-whole"));
            const wide = found.map((th) => th.offsetWidth);
            found.forEach((th, i) => {
                if (wide[i] > (parseFloat(th.style.width) || 0)) th.style.width = `${wide[i]}px`;
            });
            placePins.current();
        });
    };
    useIsomorphicLayoutEffect(() => {
        heads().forEach((th) => { th.style.width = ""; });
        return () => cancelAnimationFrame(frame.current);
    }, [shown, fit]);
    useEffect(() => {
        const table = tableRef.current;
        const scroller = table?.parentElement;
        if (!table || !scroller) return;
        const onScroll = () => {
            table.toggleAttribute("data-scrolled", Math.abs(scroller.scrollLeft) > 0);
            table.toggleAttribute("data-scrolled-y", scroller.scrollTop > 0);
        };
        scroller.addEventListener("scroll", onScroll, { passive: true });
        const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => placePins.current());
        observer?.observe(table);
        return () => {
            scroller.removeEventListener("scroll", onScroll);
            observer?.disconnect();
        };
    }, []);

    const sizing = (): Sizing => ({
        table: tableRef.current!,
        widths: ownWidths,
        extra,
        widthOf: (id) => {
            const column = shown.find((c) => c.id === id);
            return (column && widthOf(column)) ?? WIDTH;
        },
        placePins: () => placePins.current(),
        commit: setWidths,
    });
    /* ---------- one row in the Tab order when rows open something ---------- */

    const stopRef = useRef<HTMLElement | null>(null);
    useEffect(() => {
        if (!onRowClick) return;
        if (stopRef.current?.isConnected) return;
        const first = tableRef.current?.querySelector<HTMLElement>("tr[data-row]");
        if (first) {
            first.tabIndex = 0;
            stopRef.current = first;
        }
    });
    const rowKey = (event: ReactKeyboardEvent<HTMLTableElement>) => {
        const row = event.target as HTMLElement;
        if (!onRowClick || !row.matches("tr[data-row]")) return;
        const list = Array.from(tableRef.current!.querySelectorAll<HTMLElement>("tr[data-row]"));
        const at = list.indexOf(row);
        const to = event.key === "ArrowDown" ? list[at + 1] : event.key === "ArrowUp" ? list[at - 1] : event.key === "Home" ? list[0] : event.key === "End" ? list[list.length - 1] : undefined;
        if (to) {
            event.preventDefault();
            to.focus();
        } else if (event.key === "Enter") {
            event.preventDefault();
            row.click();
        } else if (event.key === " " && selects) {
            event.preventDefault();
            actions.current.shift = event.shiftKey;
            actions.current.select(row.dataset.row!);
        }
    };

    /* ---------- drawing ---------- */

    const state = error ? "error" : loading ? "loading" : sorted.length === 0 ? (rows.length > 0 || filtered ? "noResults" : "empty") : null;
    const span = shown.length + 1 + (selects ? 1 : 0) + (rowMenu ? 1 : 0);
    // decided the same way on the server, which has no observer, so that the two draw the same
    const windowed = !state && (virtualize ?? sorted.length >= WINDOW_FROM) && (typeof window === "undefined" || typeof IntersectionObserver !== "undefined");

    // the first column names its row on a card, unless another says it does
    const cards = useMemo(() => (!responsive || shown.some((c) => c.card === "title") ? shown : shown.map((c) => (c.id === columns[0]?.id && !c.card ? { ...c, card: "title" as const } : c))), [shown, responsive, columns]);

    const menuFor = (target: HTMLElement) => {
        const id = target.closest<HTMLElement>("tr[data-row]")?.dataset.row;
        const row = id === undefined ? null : sorted[ids.indexOf(id)];
        return row ? rowMenu?.(row) : null;
    };

    const drawRow = (row: Row | null, at: number) => {
        const id = ids[at];
        if (row === null) {
            return (
                <tr key={id} aria-hidden="true" className="yunui-dt-slot">
                    <td colSpan={span} className="yunui-dt-room" style={{ height: rowHeight ?? ROW_HEIGHT - 1 }} />
                </tr>
            );
        }
        const name = rowLabel?.(row) ?? id;
        const drawn = (
            <DataRow<Row>
                key={id}
                row={row}
                id={id}
                name={name}
                index={places[at] + 1}
                more={rowProps?.(row)}
                fit={fit}
                columns={cards}
                pins={pins}
                actions={actions}
                selected={!selects ? null : can(row) ? chosen.has(id) : "off"}
                active={id === activeRow}
                clickable={!!onRowClick}
                hasMenu={!!rowMenu}
                retryable={!!onRetryCell}
                cards={responsive}
                selectText={text.selectRow(name)}
                menuText={text.rowActions(name)}
                pendingText={text.pending}
                failedText={text.failed}
                retryText={text.retry}
            />
        );
        // always keyed the same, so that a heading coming or going does not mount its row again
        return divider ? (
            <Fragment key={id}>
                {headings![at] != null && headings![at] !== false && (
                    <tr className="yunui-dt-divider">
                        <th colSpan={span} scope="colgroup" className="p-0 text-start font-normal">
                            {/* the words stay in sight while the table is scrolled sideways */}
                            <div className={rowHeadingClass}><span className="sticky start-3">{headings![at]}</span></div>
                        </th>
                    </tr>
                )}
                {drawn}
            </Fragment>
        ) : drawn;
    };

    const ownBar = bulkBar === "own";
    const toolbarContent = !!(toolbar || filters?.length || columnMenu || (selects && ownBar));
    // without a bar of its own, a card table still needs the box that chooses all, on a narrow screen only
    const toolbarShown = toolbarContent || (selects && responsive);
    const picked = ownBar ? selectedIds.length : 0;

    return (
        <div ref={rootRef} data-yunui="data-table" className={cn("yunui-data-table flex w-full min-w-0 flex-col gap-2 text-left", responsive && "yunui-data-table-cards", className)}>
            {toolbarShown && (
                <div data-picked={picked > 0 || undefined} className={cn("yunui-dt-toolbar flex items-center gap-2", !toolbarContent && "hidden max-[769px]:flex")}>
                    {/* cards have no header, so choosing all comes here, over the boxes of the rows */}
                    {responsive && selects && (
                        <span className="hidden h-9 shrink-0 items-center pl-4 max-[769px]:flex">
                            <Checkbox checked={all} disabled={!pickable.length} onCheckedChange={toggleAll} aria-label={text.selectAll} />
                        </span>
                    )}
                    {/* The bar of a selection lies over the filters, which keep their room: nothing below moves. */}
                    <div className="grid h-9 min-w-0 flex-1 grid-cols-[minmax(0,1fr)] items-center">
                        <ScrollFade axis="x" ref={chipsRef} onScroll={(event) => event.currentTarget.toggleAttribute("data-back", Math.abs(event.currentTarget.scrollLeft) > 1)} className={cn("yunui-dt-strip col-start-1 row-start-1 min-w-0", picked > 0 && "invisible")}>
                          <div className="flex w-max items-center gap-1 px-0.5 py-1">
                            {toolbar}
                            {filters && filters.length > 0 && (
                                <div role="group" aria-label={text.filters} className="flex items-center gap-1">
                                    {filters.map((f) => (
                                        <Chip key={f.id} pressed={f.id === filterId} onClick={() => setFilterId(f.id)} className="shrink-0 gap-1.5">
                                            {f.tone && <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", DOTS[f.tone])} />}
                                            {f.label}
                                            <span className="tabular-nums opacity-70">{f.count ?? (rows.filter((row) => row !== null && (f.match?.(row) ?? true)).length)}</span>
                                        </Chip>
                                    ))}
                                </div>
                            )}
                          </div>
                        </ScrollFade>
                        {picked > 0 && (
                            <div className="col-start-1 row-start-1 flex h-9 min-w-0 items-center">
                                <SelectionBar
                                    count={text.selected(picked)}
                                    clear={clear}
                                    text={text}
                                    actions={(bulkActions ?? []).map(({ onSelect, ...action }) => ({ ...action, run: () => onSelect(selectedIds, clear) }))}
                                />
                            </div>
                        )}
                    </div>
                    <span className="sr-only" aria-live="polite">{picked > 0 ? text.selected(picked) : ""}</span>
                    {columnMenu && (
                        <DropdownMenu open={menuOpen} onOpenChange={(next) => { setMenuOpen(next); if (next) setMenuAsked(true); }}>
                            <DropdownMenuTrigger asChild>
                                <Button type="button" variant="outline" size="sm" className="shrink-0 gap-1.5" onPointerEnter={warm} onFocus={warm}>
                                    <Columns3 aria-hidden className="size-3.5" />
                                    <span className="max-sm:sr-only">{text.columns}</span>
                                </Button>
                            </DropdownMenuTrigger>
                            {menuAsked && (
                                <ColumnMenu
                                    columns={columns.map((c) => ({ id: c.id, name: plainLabel(c), hideable: c.hideable !== false, pinnable: c.pinnable !== false, sortable: !!c.sortable }))}
                                    hidden={hidden}
                                    pinned={pinned}
                                    sort={sort}
                                    cards={responsive}
                                    onHidden={setHidden}
                                    onPinned={setPinned}
                                    onSort={(column) => setSort(nextSort(sort, column))}
                                    onReset={() => { setWidths({}); setHidden([]); setPinned(columns[0] ? [columns[0].id] : []); }}
                                    text={text}
                                />
                            )}
                        </DropdownMenu>
                    )}
                </div>
            )}

            {columnGroup && (
                <ColumnGroup
                    group={columnGroup}
                    tableRef={tableRef}
                    ids={shown.filter((c) => typeof c.width !== "number" && ownWidths[c.id] === undefined).map((c) => c.id)}
                    minWidths={Object.fromEntries(shown.map((c) => [c.id, c.minWidth ?? 0]))}
                    grow={windowed}
                    cards={responsive ? CARDS : undefined}
                    onWidths={group}
                />
            )}

            <ContextMenu menu={menuFor} disabled={!rowMenu || !rowContextMenu}>
            <div className="yunui-dt-frame overflow-hidden rounded-2xl border border-border bg-card p-1">
                <div style={maxHeight === undefined ? undefined : ({ "--dt-max": typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight } as React.CSSProperties)}>
                    <Table
                        ref={(el) => {
                            tableRef.current = el;
                            scrollRef.current = maxHeight === undefined ? null : (el?.parentElement ?? null);
                        }}
                        lines={lines}
                        scrollLabel={label ?? text.moreScroll}
                        containerClassName={cn("rounded-none p-0", maxHeight !== undefined && "max-h-(--dt-max) overflow-y-auto [overflow-anchor:none]")}
                        className={cn("yunui-dt-table", !fit && "table-fixed")}
                        style={{ minWidth: fit ? undefined : total, ...(rowHeight === undefined ? undefined : ({ "--dt-row": `${rowHeight}px` } as React.CSSProperties)) }}
                        data-fit={fit || undefined}
                        aria-label={label}
                        data-locked={locked || undefined}
                        data-grouped={columnGroup ? true : undefined}
                        aria-rowcount={state ? undefined : records + 1}
                        aria-busy={loading || undefined}
                        onKeyDown={rowKey}
                        onFocus={(event) => {
                            const row = event.target as HTMLElement;
                            if (!onRowClick || !row.matches("tr[data-row]") || row === stopRef.current) return;
                            if (stopRef.current) stopRef.current.tabIndex = -1;
                            row.tabIndex = 0;
                            stopRef.current = row;
                        }}
                    >
                        <colgroup className="yunui-dt-cols">
                            {selects && <col style={{ width: SELECT_WIDTH }} />}
                            {shown.map((column) => <col key={column.id} data-col={column.id} style={{ width: locked ? widthOf(column) ?? WIDTH : column.width === "content" ? undefined : column.width ?? (fit ? `${100 / shares}%` : undefined) }} />)}
                            {/* takes what is left once widths are held, and nothing before */}
                            <col data-fill style={{ width: locked ? undefined : 0 }} />
                            {rowMenu && <col style={{ width: MENU_WIDTH }} />}
                        </colgroup>
                        <TableHeader className="yunui-dt-head">
                            <tr aria-rowindex={1}>
                                {selects && (
                                    <th className={cn("yunui-th yunui-dt-cell h-9 px-3 text-left align-middle", pins > 0 && "yunui-dt-pin")} style={pins > 0 ? { insetInlineStart: 0 } : undefined}>
                                        <Checkbox className="align-middle" aria-label={text.selectAll} checked={all} disabled={!pickable.length || !!state} onCheckedChange={toggleAll} />
                                    </th>
                                )}
                                {shown.map((column, i) => (
                                    <TableHead
                                        key={column.id}
                                        data-col={column.id}
                                        data-whole={(fit && column.width === "content") || undefined}
                                        align={column.align}
                                        aria-busy={column.pending || undefined}
                                        className={cn("yunui-dt-cell overflow-hidden px-3 [&>button>svg:last-child]:shrink-0", i < pins && "yunui-dt-pin", i === pins - 1 && "yunui-dt-pin-last")}
                                        style={pinStyle(i, pins)}
                                        onSort={column.sortable ? () => setSort(nextSort(sort, column.id)) : undefined}
                                        sortDirection={sort?.column === column.id ? sort.direction : false}
                                        trailing={(column.resizable ?? column.width !== "content") && (
                                            <span
                                                role="separator"
                                                tabIndex={0}
                                                aria-orientation="vertical"
                                                aria-label={text.resizeColumn(plainLabel(column))}
                                                aria-valuenow={widthOf(column) ?? WIDTH}
                                                aria-valuemin={column.minWidth ?? 80}
                                                aria-valuemax={800}
                                                className="yunui-dt-resize"
                                                onPointerDown={(event) => startResize(sizing(), column, event)}
                                                onDoubleClick={() => fitColumn(sizing(), column)}
                                                onKeyDown={(event) => {
                                                    if (!["Enter", "ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                                                    event.preventDefault();
                                                    resizeKey(sizing(), column, event.currentTarget, event.key, event.shiftKey);
                                                }}
                                                onFocus={(event) => event.currentTarget.setAttribute("aria-valuenow", String(event.currentTarget.closest("th")?.offsetWidth || (widthOf(column) ?? WIDTH)))}
                                            />
                                        )}
                                    >
                                        {column.icon && <span aria-hidden className="mr-1.5 inline-flex align-[-2px] [&_svg]:size-3.5">{column.icon}</span>}
                                        {/* a percentage width would let a content column close over its own heading */}
                                        <span className={cn("inline-block align-bottom", !(fit && column.width === "content") && "min-w-0 max-w-full truncate")}>{column.header}</span>
                                        {/* a share of the room has no least width of its own */}
                                        {fit && column.width === undefined && <span aria-hidden className="block h-0" style={{ width: (column.minWidth ?? 160) - 24 }} />}
                                    </TableHead>
                                ))}
                                <th aria-hidden="true" className="yunui-dt-cell yunui-dt-fill" />
                                {rowMenu && <th className="yunui-th yunui-dt-cell h-9"><span className="sr-only">{text.rowActions("")}</span></th>}
                            </tr>
                        </TableHeader>
                        {state === "loading" ? (
                            <tbody aria-hidden="true" className="yunui-dt-body">
                                {Array.from({ length: loadingRows }, (_, r) => (
                                    <tr key={r}>
                                        {Array.from({ length: span }, (_, c) => (
                                            c === (selects ? 1 : 0) + shown.length
                                                ? <td key={c} className="yunui-dt-cell yunui-dt-fill" />
                                                : <td key={c} className={cn("yunui-dt-cell h-10 px-3", !rowMenu && c === span - 2 && "yunui-dt-end")}><Skeleton className={cn("h-3", selects && c === 0 ? "w-4" : (r + c) % 3 === 0 ? "w-1/2" : "w-3/4")} /></td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        ) : state ? null : windowed ? (
                            toBlocks(sorted).map((block, b) => (
                                <RowBlock key={b} as="tbody" className="yunui-dt-body" listRef={scrollRef as RefObject<HTMLElement | null>} count={block.length} estimate={rowHeight ?? ROW_HEIGHT} columns={span} startShown={b === 0} keep={false} onShown={fit ? hold : ignore}>
                                    {() => block.map((row, i) => drawRow(row, b * WINDOW_BLOCK + i))}
                                </RowBlock>
                            ))
                        ) : (
                            <tbody className="yunui-dt-body">{sorted.map(drawRow)}</tbody>
                        )}
                    </Table>
                </div>
                {state === "loading" && <span role="status" className="sr-only">{text.loading}</span>}
                {state === "error" && (
                    <StateMessage status="error" size="panel" title={error === true ? text.error : error} onRetry={onRetry} retryLabel={text.retry} />
                )}
                {(state === "empty" || state === "noResults") && (
                    emptyState && state === "empty" ? emptyState : (
                        <StateMessage
                            size="panel"
                            title={state === "empty" ? text.empty : text.noResults}
                            description={(state === "empty" ? text.emptyDescription : text.noResultsDescription) || undefined}
                        />
                    )
                )}
                {footer != null && <div className="px-2 pb-1 pt-2">{footer}</div>}
            </div>
            </ContextMenu>
        </div>
    );
}

function ignore() {}
