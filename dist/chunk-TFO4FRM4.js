"use client";
import { SelectionBar, resizeKey, fitColumn, startResize } from './chunk-PR7WQ2OR.js';
import { Skeleton } from './chunk-EOPCVRRL.js';
import { ContextMenu } from './chunk-QDUIKT7X.js';
import { TableCell, Table, TableHeader, TableHead } from './chunk-43TSNZ45.js';
import { Chip } from './chunk-VIJINFPK.js';
import { DropdownMenu, DropdownMenuTrigger } from './chunk-RH5KM43T.js';
import { Checkbox } from './chunk-6FXE6NDB.js';
import { fetched } from './chunk-A2RTK36L.js';
import { ScrollFade } from './chunk-T43KDVIM.js';
import { chain } from './chunk-KIVJMQSJ.js';
import { StateMessage } from './chunk-HZ5AAFBI.js';
import { TextShimmer } from './chunk-4VHU44YT.js';
import { Button } from './chunk-QX4XVR5A.js';
import { WINDOW_FROM, toBlocks, RowBlock, WINDOW_BLOCK } from './chunk-HG5FLMWB.js';
import { sameNode, useSteady } from './chunk-SPWF3RB2.js';
import { TextAction, IconAction, rowHeadingClass } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import { memo, useMemo, useState, useRef, useCallback, useEffect, Fragment as Fragment$1 } from 'react';
import { MoreHorizontal, Columns3 } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var collator = typeof Intl !== "undefined" ? /* @__PURE__ */ new Intl.Collator(void 0, { numeric: true, sensitivity: "base" }) : void 0;
function nextSort(sort, column) {
  if (sort?.column !== column) return { column, direction: "asc" };
  return sort.direction === "asc" ? { column, direction: "desc" } : null;
}
function sortRows(rows, columns, sort) {
  const column = sort && columns.find((c) => c.id === sort.column);
  if (!column) return rows;
  if (rows.some((row) => row === null)) {
    const ordered = sortRows(rows.filter((row) => row !== null), columns, sort);
    let next = 0;
    return rows.map((row) => row === null ? row : ordered[next++]);
  }
  const value = column.sortValue ?? ((row) => row[column.id]);
  const way = sort.direction === "asc" ? 1 : -1;
  return rows.map((row) => {
    const v = value(row);
    return [row, v instanceof Date ? v.getTime() : typeof v === "boolean" ? Number(v) : v];
  }).sort(([, a], [, b]) => {
    const noA = a === null || a === void 0 || a === "";
    const noB = b === null || b === void 0 || b === "";
    if (noA || noB) return Number(noA) - Number(noB);
    if (typeof a === "number" && typeof b === "number") return (a - b) * way;
    return (collator ? collator.compare(String(a), String(b)) : String(a).localeCompare(String(b))) * way;
  }).map(([row]) => row);
}
var ColumnGroup = /* @__PURE__ */ fetched(() => import('./parts/patterns/data-table-group.js').then((m) => m.ColumnGroup));
var menus = () => import('./parts/patterns/data-table-menus.js');
var ColumnMenu = /* @__PURE__ */ fetched(() => menus().then((m) => m.ColumnMenu));
var RowMenu = /* @__PURE__ */ fetched(() => menus().then((m) => m.RowMenu));
var warm = () => void menus().catch(() => {
});
var LABELS = {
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
  moreScroll: "Table, scrollable"
};
var NO_WIDTHS = {};
var SELECT_WIDTH = 40;
var MENU_WIDTH = 44;
var WIDTH = 180;
var ROW_HEIGHT = 41;
var DOTS = { neutral: "bg-muted-foreground", success: "bg-(--success)", warning: "bg-(--warning)", error: "bg-(--error)", info: "bg-(--info)" };
var INTERACTIVE = "a,button,input,select,textarea,label,[role=checkbox],[role=menu],[role=menuitem],[data-row-stop]";
var plainLabel = (column) => column.label ?? (typeof column.header === "string" ? column.header : column.id);
var defaultId = (row) => String(row.id);
function useHeld(held, initial, onChange) {
  const [own, setOwn] = useState(initial);
  const value = held === void 0 ? own : held;
  return [value, (next) => {
    if (held === void 0) setOwn(next);
    onChange?.(next);
  }];
}
var loadField = () => import('./parts/patterns/data-table-edit.js').then((m) => m.EditField);
var EditField = /* @__PURE__ */ fetched(loadField);
var warmField = () => void loadField().catch(() => {
});
function EditCell({ row, edit, field, name, end, actions, children }) {
  const [open, setOpen] = useState(false);
  const button = useRef(null);
  const pressed = useRef(0);
  const back = useRef(false);
  useIsomorphicLayoutEffect(() => {
    if (open || !back.current) return;
    back.current = false;
    button.current?.focus();
  }, [open]);
  const value = edit.value(row);
  const words = actions.current.editName(field, name);
  return /* @__PURE__ */ jsxs("span", { className: "relative block", children: [
    /* @__PURE__ */ jsx(
      "button",
      {
        ref: button,
        type: "button",
        "data-row-stop": true,
        "aria-label": `${words}: ${value}`,
        className: cn("-mx-1.5 block min-h-7 w-[calc(100%+0.75rem)] touch-manipulation truncate rounded-full px-1.5 [text-align:inherit] hover:bg-hover focus-ring-inset", open && "invisible"),
        onPointerEnter: warmField,
        onFocus: warmField,
        onClick: (event) => {
          if (event.detail === 0 || event.timeStamp - pressed.current < 400) setOpen(true);
          pressed.current = event.timeStamp;
        },
        onDoubleClick: () => setOpen(true),
        children
      }
    ),
    open && /* @__PURE__ */ jsx(
      EditField,
      {
        value,
        type: edit.type ?? "text",
        name: words,
        end,
        failed: actions.current.editFailed,
        validate: edit.validate,
        onCommit: (next) => edit.onCommit(row, next),
        onDone: (refocus) => {
          back.current = refocus;
          setOpen(false);
        }
      }
    )
  ] });
}
var pinStyle = (index, pins) => index < pins ? { insetInlineStart: `var(--dt-pin-${index}, 0px)` } : void 0;
var alignClass = { left: "text-left", right: "text-right tabular-nums", center: "text-center" };
var cellClass = "yunui-dt-cell h-(--dt-row,2.5rem) overflow-hidden text-ellipsis whitespace-nowrap px-3 py-1.5";
function Kebab({ row, name, label, actions }) {
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState(false);
  return /* @__PURE__ */ jsxs(DropdownMenu, { open, onOpenChange: (next) => {
    setOpen(next);
    if (next) setAsked(true);
  }, children: [
    /* @__PURE__ */ jsx(DropdownMenuTrigger, { asChild: true, children: /* @__PURE__ */ jsx(IconAction, { label, size: "md", onPointerEnter: warm, onFocusCapture: warm, children: /* @__PURE__ */ jsx(MoreHorizontal, { "aria-hidden": true }) }) }),
    asked && /* @__PURE__ */ jsx(RowMenu, { name, render: () => actions.current.menu(row) })
  ] });
}
function DataRowImpl({ row, id, name, index, columns, pins, actions, selected, active, clickable, hasMenu, retryable, cards, selectText, menuText, pendingText, failedText, retryText, more, fit }) {
  const made = useMemo(() => {
    const facts = [];
    const drawn = columns.map((column, i) => {
      const state = column.state?.(row) ?? (column.pending ? "pending" : "ready");
      const failed = state === "error" || typeof state === "object";
      const place = column.card ?? "field";
      const edit = state === "ready" ? column.edit : void 0;
      const editable = (node) => edit ? /* @__PURE__ */ jsx(EditCell, { row, edit, field: edit.label ?? plainLabel(column), name, end: column.align === "right", actions, children: node }) : node;
      const value = state === "pending" ? /* @__PURE__ */ jsx(TextShimmer, { text: pendingText, className: "text-xs" }) : failed ? /* @__PURE__ */ jsxs("span", { className: "inline-flex max-w-full items-center gap-1.5 text-xs text-soft", children: [
        /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "size-1.5 shrink-0 rounded-full bg-(--error)" }),
        /* @__PURE__ */ jsx("span", { className: "truncate", children: typeof state === "object" ? state.error : failedText }),
        retryable && /* @__PURE__ */ jsx(TextAction, { onClick: () => actions.current.retry(id, column.id), children: retryText })
      ] }) : column.cell(row);
      if (cards && place === "meta") facts.push(/* @__PURE__ */ jsx("span", { className: "yunui-dt-fact", children: editable(state === "ready" && column.cardCell ? column.cardCell(row) : value) }, column.id));
      return /* @__PURE__ */ jsx(
        TableCell,
        {
          "data-col": column.id,
          "data-place": cards ? place : void 0,
          "data-label": cards && place === "field" ? plainLabel(column) : void 0,
          "aria-busy": state === "pending" || void 0,
          className: cn(cellClass, fit && column.width !== "content" && "yunui-dt-cut", alignClass[column.align ?? "left"], i < pins && "yunui-dt-pin", i === pins - 1 && "yunui-dt-pin-last", !hasMenu && i === columns.length - 1 && "yunui-dt-end"),
          style: pinStyle(i, pins),
          children: editable(cards && place !== "meta" && column.cardCell && state === "ready" ? /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx("span", { className: "yunui-dt-wide", children: value }),
            /* @__PURE__ */ jsx("span", { className: "yunui-dt-narrow", children: column.cardCell(row) })
          ] }) : value)
        },
        column.id
      );
    });
    if (facts.length) drawn.push(/* @__PURE__ */ jsx("td", { className: "yunui-dt-cell yunui-dt-facts", children: /* @__PURE__ */ jsx("div", { className: "yunui-dt-factline", children: facts }) }, "\\u0000facts"));
    return drawn;
  }, [row, id, columns, pins, actions, hasMenu, retryable, cards, pendingText, failedText, retryText, fit, name, menuText]);
  const cells = useSteady(made);
  return (
    // a plain row: the fill, the corners and the focus frame are the cells' (yunui.css)
    /* @__PURE__ */ jsxs(
      "tr",
      {
        ...more,
        "data-row": id,
        "aria-rowindex": index,
        "data-state": selected === true ? "selected" : more?.["data-state"],
        "data-active": active || void 0,
        "aria-current": active || void 0,
        tabIndex: clickable ? -1 : more?.tabIndex,
        onClick: clickable ? chain(more?.onClick, (event) => {
          const target = event.target;
          if (!event.currentTarget.contains(target) || target.closest(INTERACTIVE) || window.getSelection()?.toString()) return;
          actions.current.click(row);
        }) : more?.onClick,
        "data-answers": clickable || hasMenu || selected !== null || void 0,
        className: cn("yunui-dt-row", clickable && "cursor-pointer", more?.className),
        children: [
          selected !== null && /* @__PURE__ */ jsx(
            TableCell,
            {
              className: cn(cellClass, "yunui-dt-select select-none [&:has([role=checkbox])]:pr-3", pins > 0 && "yunui-dt-pin"),
              style: pins > 0 ? { insetInlineStart: 0 } : void 0,
              onClickCapture: (event) => {
                actions.current.shift = event.shiftKey;
              },
              children: /* @__PURE__ */ jsx(Checkbox, { className: "align-middle", "aria-label": selectText, checked: selected === true, disabled: selected === "off", onCheckedChange: () => actions.current.select(id) })
            }
          ),
          cells,
          /* @__PURE__ */ jsx("td", { "aria-hidden": "true", className: "yunui-dt-cell yunui-dt-fill" }),
          hasMenu && /* @__PURE__ */ jsx(TableCell, { className: cn(cellClass, "yunui-dt-menu px-2 text-right"), children: /* @__PURE__ */ jsx(Kebab, { row, name, label: menuText, actions }) })
        ]
      }
    )
  );
}
var DataRow = /* @__PURE__ */ memo(
  DataRowImpl,
  (before, after) => Object.keys(after).every((key) => key === "more" ? sameNode(before.more, after.more) : Object.is(before[key], after[key]))
);
var CARDS = "(max-width: 768px)";
function useTooNarrow(ref, columns, responsive) {
  const [out, setOut] = useState("");
  const limits = columns.filter((c) => c.hideBelow !== void 0);
  const key = limits.map((c) => `${c.id}${c.hideBelow}`).join("");
  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || !key) return setOut("");
    const measure = () => {
      const width = el.clientWidth;
      const all = !width || responsive && !!window.matchMedia?.(CARDS).matches;
      setOut(all ? "" : limits.filter((c) => width < c.hideBelow).map((c) => c.id).join(""));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [key, responsive]);
  return out;
}
var STEPS = [["lg", 1024], ["md", 768], ["sm", 640]];
function useRowHeight(ref, rowHeight) {
  const by = typeof rowHeight === "object" ? rowHeight : void 0;
  const [px, setPx] = useState(by?.base);
  const key = by ? `${by.base} ${by.sm} ${by.md} ${by.lg}` : "";
  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || !by) return;
    const measure = () => {
      const width = el.clientWidth;
      setPx(STEPS.reduce((found, [name, from]) => found ?? (width >= from ? by[name] : void 0), void 0) ?? by.base);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [key]);
  return by ? px : rowHeight;
}
function DataTable(props) {
  const {
    columns,
    rows,
    rowId = defaultId,
    rowLabel,
    label,
    manualSort,
    selectable = false,
    bulkActions,
    activeRow,
    lines = false,
    filters,
    filtered,
    columnMenu = true,
    toolbar,
    onRowClick,
    rowMenu,
    rowContextMenu = true,
    onRetryCell,
    loading = false,
    loadingRows = 5,
    error,
    onRetry,
    emptyState,
    footer,
    maxHeight,
    responsive = false,
    virtualize,
    className,
    rowProps,
    divider,
    bulkBar = "own",
    columnGroup
  } = props;
  const text = { ...LABELS, ...props.labels };
  const [sort, setSort] = useHeld(props.sort, () => props.defaultSort ?? null, props.onSortChange);
  const [selectedIds, setSelectedIds] = useHeld(props.selected, () => props.defaultSelected ?? [], props.onSelectedChange);
  const [filterId, setFilterId] = useHeld(props.filter, () => props.defaultFilter ?? filters?.[0]?.id ?? "", props.onFilterChange);
  const [hidden, setHidden] = useHeld(props.hiddenColumns, () => props.defaultHiddenColumns ?? [], props.onHiddenColumnsChange);
  const [pinned, setPinned] = useHeld(props.pinnedColumns, () => props.defaultPinnedColumns ?? (columns[0] ? [columns[0].id] : []), props.onPinnedColumnsChange);
  const [ownWidths, setWidths] = useHeld(props.columnWidths, () => props.defaultColumnWidths ?? {}, props.onColumnWidthsChange);
  const [grouped, setGrouped] = useState(NO_WIDTHS);
  const widths = useMemo(() => columnGroup ? { ...grouped, ...ownWidths } : ownWidths, [columnGroup, grouped, ownWidths]);
  const group = useCallback((next) => setGrouped((now) => sameNode(now, next) ? now : next), []);
  const hiddenKey = hidden.join("");
  const pinnedKey = pinned.join("");
  const rootRef = useRef(null);
  const narrow = useTooNarrow(rootRef, columns, responsive);
  const rowHeight = useRowHeight(rootRef, props.rowHeight);
  const [shown, pins] = useMemo(() => {
    const out = narrow.split("");
    const visible = columns.filter((c) => !hidden.includes(c.id) && !out.includes(c.id));
    const held = visible.filter((c) => pinned.includes(c.id));
    return [[...held, ...visible.filter((c) => !pinned.includes(c.id))], held.length];
  }, [columns, hiddenKey, pinnedKey, narrow]);
  const activeFilter = filters?.find((f) => f.id === filterId);
  const match = activeFilter?.match;
  const found = match ? rows.filter((row) => row === null || match(row)) : rows;
  const kept = match && found.every((row) => row === null) && rows.some((row) => row !== null) ? [] : found;
  const sorted = useMemo(
    () => manualSort ? kept : sortRows(kept, columns, sort),
    [rows, filterId, columns, sort?.column, sort?.direction, manualSort]
    // eslint-disable-line react-hooks/exhaustive-deps
  );
  const ids = sorted.map((row, at) => row === null ? `\0slot-${at}` : rowId(row));
  let records = 0;
  const places = sorted.map((row) => row === null ? records : ++records);
  let last = null;
  const headings = divider && sorted.map((row) => {
    if (row === null) return null;
    const heading = divider(row, last);
    last = row;
    return heading;
  });
  const chosen = new Set(selectedIds);
  const can = (row) => row !== null && (typeof selectable === "function" ? selectable(row) : selectable);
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
    requestAnimationFrame(() => tableRef.current?.querySelector("thead [role=checkbox]")?.focus());
  };
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuAsked, setMenuAsked] = useState(false);
  const chipsRef = useRef(null);
  useEffect(() => {
    const strip = chipsRef.current;
    const chip = strip?.querySelector('[aria-pressed="true"]');
    if (!strip || !chip) return;
    const room = strip.getBoundingClientRect();
    const at = chip.getBoundingClientRect();
    const past = at.right - room.right + 24;
    if (at.left < room.left + (strip.scrollLeft ? 24 : 0)) strip.scrollLeft += at.left - room.left - 24;
    else if (past > 24 || past > 0 && strip.scrollLeft + strip.clientWidth < strip.scrollWidth) strip.scrollLeft += past;
  }, [filterId]);
  const anchor = useRef(null);
  const actions = useRef({ shift: false });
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
  const tableRef = useRef(null);
  const scrollRef = useRef(null);
  const locked = shown.length > 0 && shown.some((c) => widths[c.id] !== void 0);
  const widthOf = (column) => widths[column.id] ?? (typeof column.width === "number" ? column.width : void 0);
  const fit = !locked && shown.some((c) => c.width === "content");
  const shares = fit ? shown.filter((c) => c.width === void 0).length : 0;
  const extra = (selects ? SELECT_WIDTH : 0) + (rowMenu ? MENU_WIDTH : 0);
  const total = shown.reduce((sum, c) => sum + (widthOf(c) ?? WIDTH), extra);
  const heads = () => Array.from(tableRef.current?.querySelectorAll("thead th[data-col]") ?? []);
  const placePins = useRef(() => {
  });
  placePins.current = () => {
    const table = tableRef.current;
    if (!table) return;
    const found2 = heads().slice(0, pins);
    let left = selects ? SELECT_WIDTH : 0;
    const offsets = found2.map((th) => {
      const at = left;
      left += th.offsetWidth;
      return at;
    });
    offsets.forEach((at, i) => table.style.setProperty(`--dt-pin-${i}`, `${at}px`));
    const room = table.parentElement?.clientWidth ?? 0;
    table.toggleAttribute("data-unpinned", room > 0 && left > room * 0.66);
  };
  useIsomorphicLayoutEffect(() => placePins.current(), [shown, pins, selects, locked, widths]);
  const frame = useRef(0);
  const hold = () => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const found2 = heads().filter((th) => th.hasAttribute("data-whole"));
      const wide = found2.map((th) => th.offsetWidth);
      found2.forEach((th, i) => {
        if (wide[i] > (parseFloat(th.style.width) || 0)) th.style.width = `${wide[i]}px`;
      });
      placePins.current();
    });
  };
  useIsomorphicLayoutEffect(() => {
    heads().forEach((th) => {
      th.style.width = "";
    });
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
  const sizing = () => ({
    table: tableRef.current,
    widths: ownWidths,
    extra,
    widthOf: (id) => {
      const column = shown.find((c) => c.id === id);
      return (column && widthOf(column)) ?? WIDTH;
    },
    placePins: () => placePins.current(),
    commit: setWidths
  });
  const stopRef = useRef(null);
  useEffect(() => {
    if (!onRowClick) return;
    if (stopRef.current?.isConnected) return;
    const first = tableRef.current?.querySelector("tr[data-row]");
    if (first) {
      first.tabIndex = 0;
      stopRef.current = first;
    }
  });
  const rowKey = (event) => {
    const row = event.target;
    if (!onRowClick || !row.matches("tr[data-row]")) return;
    const list = Array.from(tableRef.current.querySelectorAll("tr[data-row]"));
    const at = list.indexOf(row);
    const to = event.key === "ArrowDown" ? list[at + 1] : event.key === "ArrowUp" ? list[at - 1] : event.key === "Home" ? list[0] : event.key === "End" ? list[list.length - 1] : void 0;
    if (to) {
      event.preventDefault();
      to.focus();
    } else if (event.key === "Enter") {
      event.preventDefault();
      row.click();
    } else if (event.key === " " && selects) {
      event.preventDefault();
      actions.current.shift = event.shiftKey;
      actions.current.select(row.dataset.row);
    }
  };
  const state = error ? "error" : loading ? "loading" : sorted.length === 0 ? rows.length > 0 || filtered ? "noResults" : "empty" : null;
  const span = shown.length + 1 + (selects ? 1 : 0) + (rowMenu ? 1 : 0);
  const windowed = !state && (virtualize ?? sorted.length >= WINDOW_FROM) && (typeof window === "undefined" || typeof IntersectionObserver !== "undefined");
  const cards = useMemo(() => !responsive || shown.some((c) => c.card === "title") ? shown : shown.map((c) => c.id === columns[0]?.id && !c.card ? { ...c, card: "title" } : c), [shown, responsive, columns]);
  const menuFor = (target) => {
    const id = target.closest("tr[data-row]")?.dataset.row;
    const row = id === void 0 ? null : sorted[ids.indexOf(id)];
    return row ? rowMenu?.(row) : null;
  };
  const drawRow = (row, at) => {
    const id = ids[at];
    if (row === null) {
      return /* @__PURE__ */ jsx("tr", { "aria-hidden": "true", className: "yunui-dt-slot", children: /* @__PURE__ */ jsx("td", { colSpan: span, className: "yunui-dt-room", style: { height: rowHeight ?? ROW_HEIGHT - 1 } }) }, id);
    }
    const name = rowLabel?.(row) ?? id;
    const drawn = /* @__PURE__ */ jsx(
      DataRow,
      {
        row,
        id,
        name,
        index: places[at] + 1,
        more: rowProps?.(row),
        fit,
        columns: cards,
        pins,
        actions,
        selected: !selects ? null : can(row) ? chosen.has(id) : "off",
        active: id === activeRow,
        clickable: !!onRowClick,
        hasMenu: !!rowMenu,
        retryable: !!onRetryCell,
        cards: responsive,
        selectText: text.selectRow(name),
        menuText: text.rowActions(name),
        pendingText: text.pending,
        failedText: text.failed,
        retryText: text.retry
      },
      id
    );
    return divider ? /* @__PURE__ */ jsxs(Fragment$1, { children: [
      headings[at] != null && headings[at] !== false && /* @__PURE__ */ jsx("tr", { className: "yunui-dt-divider", children: /* @__PURE__ */ jsx("th", { colSpan: span, scope: "colgroup", className: "p-0 text-start font-normal", children: /* @__PURE__ */ jsx("div", { className: rowHeadingClass, children: /* @__PURE__ */ jsx("span", { className: "sticky start-3", children: headings[at] }) }) }) }),
      drawn
    ] }, id) : drawn;
  };
  const ownBar = bulkBar === "own";
  const toolbarContent = !!(toolbar || filters?.length || columnMenu || selects && ownBar);
  const toolbarShown = toolbarContent || selects && responsive;
  const picked = ownBar ? selectedIds.length : 0;
  return /* @__PURE__ */ jsxs("div", { ref: rootRef, "data-yunui": "data-table", className: cn("yunui-data-table flex w-full min-w-0 flex-col gap-2 text-left", responsive && "yunui-data-table-cards", className), children: [
    toolbarShown && /* @__PURE__ */ jsxs("div", { "data-picked": picked > 0 || void 0, className: cn("yunui-dt-toolbar flex items-center gap-2", !toolbarContent && "hidden max-[769px]:flex"), children: [
      responsive && selects && /* @__PURE__ */ jsx("span", { className: "hidden h-9 shrink-0 items-center pl-4 max-[769px]:flex", children: /* @__PURE__ */ jsx(Checkbox, { checked: all, disabled: !pickable.length, onCheckedChange: toggleAll, "aria-label": text.selectAll }) }),
      /* @__PURE__ */ jsxs("div", { className: "grid h-9 min-w-0 flex-1 grid-cols-[minmax(0,1fr)] items-center", children: [
        /* @__PURE__ */ jsx(ScrollFade, { axis: "x", ref: chipsRef, onScroll: (event) => event.currentTarget.toggleAttribute("data-back", Math.abs(event.currentTarget.scrollLeft) > 1), className: cn("yunui-dt-strip col-start-1 row-start-1 min-w-0", picked > 0 && "invisible"), children: /* @__PURE__ */ jsxs("div", { className: "flex w-max items-center gap-1 px-0.5 py-1", children: [
          toolbar,
          filters && filters.length > 0 && /* @__PURE__ */ jsx("div", { role: "group", "aria-label": text.filters, className: "flex items-center gap-1", children: filters.map((f) => /* @__PURE__ */ jsxs(Chip, { pressed: f.id === filterId, onClick: () => setFilterId(f.id), className: "shrink-0 gap-1.5", children: [
            f.tone && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn("size-1.5 shrink-0 rounded-full", DOTS[f.tone]) }),
            f.label,
            /* @__PURE__ */ jsx("span", { className: "tabular-nums opacity-70", children: f.count ?? rows.filter((row) => row !== null && (f.match?.(row) ?? true)).length })
          ] }, f.id)) })
        ] }) }),
        picked > 0 && /* @__PURE__ */ jsx("div", { className: "col-start-1 row-start-1 flex h-9 min-w-0 items-center", children: /* @__PURE__ */ jsx(
          SelectionBar,
          {
            count: text.selected(picked),
            clear,
            text,
            actions: (bulkActions ?? []).map(({ onSelect, ...action }) => ({ ...action, run: () => onSelect(selectedIds, clear) }))
          }
        ) })
      ] }),
      /* @__PURE__ */ jsx("span", { className: "sr-only", "aria-live": "polite", children: picked > 0 ? text.selected(picked) : "" }),
      columnMenu && /* @__PURE__ */ jsxs(DropdownMenu, { open: menuOpen, onOpenChange: (next) => {
        setMenuOpen(next);
        if (next) setMenuAsked(true);
      }, children: [
        /* @__PURE__ */ jsx(DropdownMenuTrigger, { asChild: true, children: /* @__PURE__ */ jsxs(Button, { type: "button", variant: "outline", size: "sm", className: "shrink-0 gap-1.5", onPointerEnter: warm, onFocus: warm, children: [
          /* @__PURE__ */ jsx(Columns3, { "aria-hidden": true, className: "size-3.5" }),
          /* @__PURE__ */ jsx("span", { className: "max-sm:sr-only", children: text.columns })
        ] }) }),
        menuAsked && /* @__PURE__ */ jsx(
          ColumnMenu,
          {
            columns: columns.map((c) => ({ id: c.id, name: plainLabel(c), hideable: c.hideable !== false, pinnable: c.pinnable !== false, sortable: !!c.sortable })),
            hidden,
            pinned,
            sort,
            cards: responsive,
            onHidden: setHidden,
            onPinned: setPinned,
            onSort: (column) => setSort(nextSort(sort, column)),
            onReset: () => {
              setWidths({});
              setHidden([]);
              setPinned(columns[0] ? [columns[0].id] : []);
            },
            text
          }
        )
      ] })
    ] }),
    columnGroup && /* @__PURE__ */ jsx(
      ColumnGroup,
      {
        group: columnGroup,
        tableRef,
        ids: shown.filter((c) => typeof c.width !== "number" && ownWidths[c.id] === void 0).map((c) => c.id),
        minWidths: Object.fromEntries(shown.map((c) => [c.id, c.minWidth ?? 0])),
        grow: windowed,
        cards: responsive ? CARDS : void 0,
        onWidths: group
      }
    ),
    /* @__PURE__ */ jsx(ContextMenu, { menu: menuFor, disabled: !rowMenu || !rowContextMenu, children: /* @__PURE__ */ jsxs("div", { className: "yunui-dt-frame overflow-hidden rounded-2xl border border-border bg-card p-1", children: [
      /* @__PURE__ */ jsx("div", { style: maxHeight === void 0 ? void 0 : { "--dt-max": typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight }, children: /* @__PURE__ */ jsxs(
        Table,
        {
          ref: (el) => {
            tableRef.current = el;
            scrollRef.current = maxHeight === void 0 ? null : el?.parentElement ?? null;
          },
          lines,
          scrollLabel: label ?? text.moreScroll,
          containerClassName: cn("rounded-none p-0", maxHeight !== void 0 && "max-h-(--dt-max) overflow-y-auto [overflow-anchor:none]"),
          className: cn("yunui-dt-table", !fit && "table-fixed"),
          style: { minWidth: fit ? void 0 : total, ...rowHeight === void 0 ? void 0 : { "--dt-row": `${rowHeight}px` } },
          "data-fit": fit || void 0,
          "aria-label": label,
          "data-locked": locked || void 0,
          "data-grouped": columnGroup ? true : void 0,
          "aria-rowcount": state ? void 0 : records + 1,
          "aria-busy": loading || void 0,
          onKeyDown: rowKey,
          onFocus: (event) => {
            const row = event.target;
            if (!onRowClick || !row.matches("tr[data-row]") || row === stopRef.current) return;
            if (stopRef.current) stopRef.current.tabIndex = -1;
            row.tabIndex = 0;
            stopRef.current = row;
          },
          children: [
            /* @__PURE__ */ jsxs("colgroup", { className: "yunui-dt-cols", children: [
              selects && /* @__PURE__ */ jsx("col", { style: { width: SELECT_WIDTH } }),
              shown.map((column) => /* @__PURE__ */ jsx("col", { "data-col": column.id, style: { width: locked ? widthOf(column) ?? WIDTH : column.width === "content" ? void 0 : column.width ?? (fit ? `${100 / shares}%` : void 0) } }, column.id)),
              /* @__PURE__ */ jsx("col", { "data-fill": true, style: { width: locked ? void 0 : 0 } }),
              rowMenu && /* @__PURE__ */ jsx("col", { style: { width: MENU_WIDTH } })
            ] }),
            /* @__PURE__ */ jsx(TableHeader, { className: "yunui-dt-head", children: /* @__PURE__ */ jsxs("tr", { "aria-rowindex": 1, children: [
              selects && /* @__PURE__ */ jsx("th", { className: cn("yunui-th yunui-dt-cell h-9 px-3 text-left align-middle", pins > 0 && "yunui-dt-pin"), style: pins > 0 ? { insetInlineStart: 0 } : void 0, children: /* @__PURE__ */ jsx(Checkbox, { className: "align-middle", "aria-label": text.selectAll, checked: all, disabled: !pickable.length || !!state, onCheckedChange: toggleAll }) }),
              shown.map((column, i) => /* @__PURE__ */ jsxs(
                TableHead,
                {
                  "data-col": column.id,
                  "data-whole": fit && column.width === "content" || void 0,
                  align: column.align,
                  "aria-busy": column.pending || void 0,
                  className: cn("yunui-dt-cell overflow-hidden px-3 [&>button>svg:last-child]:shrink-0", i < pins && "yunui-dt-pin", i === pins - 1 && "yunui-dt-pin-last"),
                  style: pinStyle(i, pins),
                  onSort: column.sortable ? () => setSort(nextSort(sort, column.id)) : void 0,
                  sortDirection: sort?.column === column.id ? sort.direction : false,
                  trailing: (column.resizable ?? column.width !== "content") && /* @__PURE__ */ jsx(
                    "span",
                    {
                      role: "separator",
                      tabIndex: 0,
                      "aria-orientation": "vertical",
                      "aria-label": text.resizeColumn(plainLabel(column)),
                      "aria-valuenow": widthOf(column) ?? WIDTH,
                      "aria-valuemin": column.minWidth ?? 80,
                      "aria-valuemax": 800,
                      className: "yunui-dt-resize",
                      onPointerDown: (event) => startResize(sizing(), column, event),
                      onDoubleClick: () => fitColumn(sizing(), column),
                      onKeyDown: (event) => {
                        if (!["Enter", "ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                        event.preventDefault();
                        resizeKey(sizing(), column, event.currentTarget, event.key, event.shiftKey);
                      },
                      onFocus: (event) => event.currentTarget.setAttribute("aria-valuenow", String(event.currentTarget.closest("th")?.offsetWidth || (widthOf(column) ?? WIDTH)))
                    }
                  ),
                  children: [
                    column.icon && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "mr-1.5 inline-flex align-[-2px] [&_svg]:size-3.5", children: column.icon }),
                    /* @__PURE__ */ jsx("span", { className: cn("inline-block align-bottom", !(fit && column.width === "content") && "min-w-0 max-w-full truncate"), children: column.header }),
                    fit && column.width === void 0 && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "block h-0", style: { width: (column.minWidth ?? 160) - 24 } })
                  ]
                },
                column.id
              )),
              /* @__PURE__ */ jsx("th", { "aria-hidden": "true", className: "yunui-dt-cell yunui-dt-fill" }),
              rowMenu && /* @__PURE__ */ jsx("th", { className: "yunui-th yunui-dt-cell h-9", children: /* @__PURE__ */ jsx("span", { className: "sr-only", children: text.rowActions("") }) })
            ] }) }),
            state === "loading" ? /* @__PURE__ */ jsx("tbody", { "aria-hidden": "true", className: "yunui-dt-body", children: Array.from({ length: loadingRows }, (_, r) => /* @__PURE__ */ jsx("tr", { children: Array.from({ length: span }, (_2, c) => c === (selects ? 1 : 0) + shown.length ? /* @__PURE__ */ jsx("td", { className: "yunui-dt-cell yunui-dt-fill" }, c) : /* @__PURE__ */ jsx("td", { className: cn("yunui-dt-cell h-10 px-3", !rowMenu && c === span - 2 && "yunui-dt-end"), children: /* @__PURE__ */ jsx(Skeleton, { className: cn("h-3", selects && c === 0 ? "w-4" : (r + c) % 3 === 0 ? "w-1/2" : "w-3/4") }) }, c)) }, r)) }) : state ? null : windowed ? toBlocks(sorted).map((block, b) => /* @__PURE__ */ jsx(RowBlock, { as: "tbody", className: "yunui-dt-body", listRef: scrollRef, count: block.length, estimate: rowHeight ?? ROW_HEIGHT, columns: span, startShown: b === 0, keep: false, onShown: fit ? hold : ignore, children: () => block.map((row, i) => drawRow(row, b * WINDOW_BLOCK + i)) }, b)) : /* @__PURE__ */ jsx("tbody", { className: "yunui-dt-body", children: sorted.map(drawRow) })
          ]
        }
      ) }),
      state === "loading" && /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: text.loading }),
      state === "error" && /* @__PURE__ */ jsx(StateMessage, { status: "error", size: "panel", title: error === true ? text.error : error, onRetry, retryLabel: text.retry }),
      (state === "empty" || state === "noResults") && (emptyState && state === "empty" ? emptyState : /* @__PURE__ */ jsx(
        StateMessage,
        {
          size: "panel",
          title: state === "empty" ? text.empty : text.noResults,
          description: (state === "empty" ? text.emptyDescription : text.noResultsDescription) || void 0
        }
      )),
      footer != null && /* @__PURE__ */ jsx("div", { className: "px-2 pb-1 pt-2", children: footer })
    ] }) })
  ] });
}
function ignore() {
}

export { DataTable, nextSort, sortRows };
//# sourceMappingURL=chunk-TFO4FRM4.js.map
//# sourceMappingURL=chunk-TFO4FRM4.js.map