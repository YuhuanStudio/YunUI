"use client";

import { isValidElement, memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { ListFilter, Pin, PinOff, Plus, Search, X } from "lucide-react";
import { cn } from "../lib/cn";
import { Chevron, IconAction, panelClass, TextAction } from "./parts";
import { SpinnerGlyph } from "./spinner";
import { isComposingKey } from "../lib/composing";
import { FloatingPanel } from "../lib/floating-panel";
import { useDismissOnOutside, useLayerEscape } from "../lib/hooks";
import { mergeLabels } from "../lib/merge-labels";
import { canWindow, RowBlock, toBlocks, useShownBlocks } from "../lib/windowed-rows";

// =====================================================
// PICKER
// The one "choose from a list" control. Single or several values, plain or searchable, local or
// server-backed, grouped, filtered, pinned, or open to a typed value: all of it is options on this
// component, so every list in a product opens, reads and answers the keyboard the same way.
// The host supplies data; the row layout belongs to YunUI (see `PickerRow`).
// =====================================================

export interface PickerOption {
    /** Reported to `onChange`. */
    value: string;
    /** The name: trigger text, first line of the row, and the main text searched. */
    label: string;
    /** One muted line under the name. Clipped to one line whatever is passed. */
    description?: ReactNode;
    /** Leading mark, drawn in a fixed 20px box. */
    icon?: ReactNode;
    /** Small glyphs after the name (capabilities, a warning). Drawn at 12px and muted. */
    marks?: ReactNode;
    /** Short trailing text: a size, a context length, why the row is off. */
    meta?: ReactNode;
    /** Group key. Rows of one group sit under one heading. */
    group?: string;
    /** Heading text; defaults to `group`. */
    groupLabel?: string;
    /** Mark beside the group's name in the filter menu. */
    groupIcon?: ReactNode;
    /** Extra text the search looks at (ids, aliases). */
    searchText?: string;
    disabled?: boolean;
}

export interface PickerFilter<O = PickerOption> {
    key: string;
    /** Row text in the filter menu. Falls back to `node`, then `key`. */
    title?: string;
    /** Mark (or whole label, when there is no `title`) in the filter menu. */
    node?: ReactNode;
    /** Every active filter must pass. */
    match: (option: O) => boolean;
}

export interface PickerLabels {
    placeholder?: string;
    search?: string;
    clearSearch?: string;
    /** Name of the filter button. */
    filters?: string;
    clearFilters?: string;
    /** Heading over the groups inside the filter menu. */
    groups?: string;
    pinned?: string;
    pin?: string;
    unpin?: string;
    noResults?: string;
    /** `multiple`: the count at the foot of the panel. */
    selectedCount?: (count: number) => string;
    /** `multiple`: the button that empties the selection, at the foot of the panel. */
    clear?: string;
    /** `multiple` with `clearable`: name of the clear button in the field. */
    clearAll?: string;
    maxReached?: string;
    removeChip?: (label: string) => string;
    moreCount?: (count: number) => string;
    /** `allowCustom`: the row that takes the typed text. */
    create?: (text: string) => string;
}

const LABELS: Required<PickerLabels> = {
    placeholder: "Select…",
    search: "Search…",
    clearSearch: "Clear search",
    filters: "Filters",
    clearFilters: "Clear filters",
    groups: "Source",
    pinned: "Pinned",
    pin: "Pin",
    unpin: "Unpin",
    noResults: "No results",
    selectedCount: (n) => `${n} selected`,
    clear: "Clear",
    clearAll: "Clear all",
    maxReached: "Maximum reached",
    removeChip: (label) => `Remove ${label}`,
    moreCount: (n) => `+${n}`,
    create: (text) => `Use “${text}”`,
};

interface PickerBaseProps {
    options: PickerOption[];
    /** A search box at the top of the panel. `"auto"` shows it from nine options. @defaultValue "auto" */
    searchable?: boolean | "auto";
    /** The host does the searching: called with the text after a pause, and nothing is filtered here. */
    onSearch?: (query: string) => void;
    /** @defaultValue 250 */
    searchDebounceMs?: number;
    /** Options are on their way. */
    loading?: boolean;
    /** Called near the end of the list while `hasMore`. */
    onLoadMore?: () => void;
    hasMore?: boolean;
    /** Offer the typed text as a value of its own (turns the search box on). A function decides which texts qualify. */
    allowCustom?: boolean | ((text: string) => boolean);
    /** Filters behind the button beside the search box; groups are listed there too. */
    filters?: PickerFilter[];
    pinned?: string[];
    /** Shows the pin button on each row. */
    onTogglePin?: (value: string) => void;
    /** Pinned above the search box, visible whatever the list holds. */
    header?: ReactNode;
    /** Under the list. A function gets the number of rows shown and is left out with none; a node (a setting that goes with the choice) always stays. */
    footer?: ReactNode | ((count: number) => ReactNode);
    /** Change it to clear the search and the filters without closing the panel. */
    resetKey?: string | number;
    /** `field` is the form control; `ghost` is bare text for a toolbar or a composer. @defaultValue "field" */
    variant?: "field" | "ghost";
    /** `md` 36px, `sm` 28px. @defaultValue "md" */
    size?: "sm" | "md";
    /** `anchor` keeps the panel as wide as the field; `auto` gives rich rows their own 352px. @defaultValue "auto" for grouped options and `ghost`, else "anchor" */
    panelWidth?: "anchor" | "auto";
    align?: "start" | "end";
    /** A button in the field that empties it. */
    clearable?: boolean;
    disabled?: boolean;
    labels?: PickerLabels;
    /** Accessible name of the field when no visible label is tied to it. */
    "aria-label"?: string;
    id?: string;
    className?: string;
    /** @internal */
    dataYunui?: string;
    /** @internal Marks the field for a host component's own styles and tests. */
    triggerMark?: string;
    /** @internal Keeps the panel inside this element sideways. */
    boundaryRef?: RefObject<HTMLElement | null>;
    /** @internal The side the panel takes while it has the room for it. Below by default. */
    side?: "top";
}

export interface PickerSingleProps extends PickerBaseProps {
    multiple?: false;
    value: string;
    onChange: (value: string) => void;
    max?: undefined;
    maxChips?: undefined;
}

export interface PickerMultipleProps extends PickerBaseProps {
    /** Several values: chips in the field, and the panel stays open. */
    multiple: true;
    value: string[];
    onChange: (value: string[]) => void;
    /** Largest number of values. */
    max?: number;
    /** Chips shown before the rest become "+N". @defaultValue 3 */
    maxChips?: number;
}

export type PickerProps = PickerSingleProps | PickerMultipleProps;

const NONE: PickerOption[] = [];

/** The id of a row, from its value: any string is a legal value, not every string is a legal id. */
export const rowDomId = (uid: string, value: string) => `${uid}-opt-${Array.from(value, (c) => c.codePointAt(0)!.toString(16)).join("-")}`;

/**
 * The same row, written again. Hosts build `options` (and the icons in them) inside their render, so identity says
 * nothing: plain data and elements are compared by what they hold, functions and everything else by identity.
 */
function sameData(a: unknown, b: unknown): boolean {
    if (Object.is(a, b)) return true;
    if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
    if (isValidElement(a) || isValidElement(b)) {
        return isValidElement(a) && isValidElement(b) && a.type === b.type && a.key === b.key && sameData(a.props, b.props);
    }
    const proto = Object.getPrototypeOf(a);
    if (proto !== Object.getPrototypeOf(b) || (proto !== Object.prototype && proto !== Array.prototype)) return false;
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every((key) => sameData((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]));
}

const focusRing = "focus-ring";
const miniButton = cn("inline-flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-hover hover:text-foreground", focusRing);

const pickerPanelClass = cn(panelClass, "flex flex-col motion-pop");

/** One control for choosing from a list. See the props: everything it can do is an option. */
export function Picker(props: PickerProps) {
    const {
        options,
        searchable = "auto",
        onSearch,
        searchDebounceMs = 250,
        loading = false,
        onLoadMore,
        hasMore = false,
        allowCustom = false,
        filters,
        pinned,
        onTogglePin,
        header,
        footer,
        resetKey,
        variant = "field",
        size = "md",
        align = "start",
        clearable = false,
        disabled = false,
        labels,
        id,
        className,
        dataYunui = "picker-panel",
        triggerMark,
        boundaryRef,
        side,
        multiple,
        max,
        maxChips = 3,
    } = props;
    const L = mergeLabels(LABELS, labels);
    const values = useMemo<string[]>(
        () => (props.multiple ? props.value : props.value ? [props.value] : []),
        [props.multiple, props.value],
    );
    const selected = useMemo(() => new Set(values), [values]);
    const atMax = !!multiple && max != null && values.length >= max;
    const remote = !!onSearch;
    // The filter button stands in the search row, so filters bring the row with them.
    const showSearch = remote || !!allowCustom || !!filters?.length || (searchable === "auto" ? options.length > 8 : searchable);

    const [openState, setOpen] = useState(false);
    const isOpen = openState && !disabled;
    // Shut, the list is not worked over: the field only has to find its own values.
    const listed = isOpen ? options : NONE;
    const byValue = useMemo(() => new Map((isOpen ? options : options.filter((o) => selected.has(o.value))).map((o) => [o.value, o] as const)), [isOpen, options, selected]);
    const grouped = listed.some((o) => o.group);
    const panelWidth = props.panelWidth ?? (grouped || variant === "ghost" ? "auto" : "anchor");
    const [query, setQuery] = useState("");
    const [group, setGroup] = useState<string | null>(null);
    const [active, setActive] = useState<string[]>([]);
    const [cursor, setCursor] = useState(-1);

    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    /** The listbox element where it is not the scrolling one (rows with pin buttons). */
    const ownerRef = useRef<HTMLDivElement>(null);
    const listboxEl = () => (onTogglePin ? ownerRef : listRef).current;
    const panelRef = useRef<HTMLDivElement>(null);
    const filterRef = useRef<HTMLDivElement>(null);
    // The filter menu is a layer of its own in the body; a press in it is a press in the picker.
    const insideRefs = useMemo(() => [panelRef, filterRef], []);
    const uid = useId();
    const listId = `${uid}-list`;
    const rowId = (value: string) => rowDomId(uid, value);

    useEffect(() => {
        setQuery("");
        setActive([]);
        setGroup(null);
    }, [resetKey]);

    const close = (refocus = true) => {
        setOpen(false);
        if (!multiple) setQuery("");
        if (refocus) triggerRef.current?.focus();
    };
    useDismissOnOutside(isOpen, () => close(false), rootRef, { escape: false, extraRefs: insideRefs });

    // The press closes this list only, not the dialog the field sits in; the filter menu takes its own.
    useLayerEscape(isOpen, () => {
        setOpen(false);
        setQuery("");
        triggerRef.current?.focus();
    }, (e) => !!(e.target as HTMLElement | null)?.closest?.("[data-yunui=picker-filter-menu]"));

    // The host searches: tell it, after a pause. The first empty text is its own starting list.
    const onSearchRef = useRef(onSearch);
    onSearchRef.current = onSearch;
    const asked = useRef(false);
    useEffect(() => {
        if (!remote) return;
        if (!asked.current) { asked.current = true; return; }
        const timer = setTimeout(() => onSearchRef.current?.(query), searchDebounceMs);
        return () => clearTimeout(timer);
    }, [query, remote, searchDebounceMs]);

    const groups = useMemo(() => {
        const map = new Map<string, { label: string; icon?: ReactNode; count: number }>();
        for (const o of listed) {
            if (!o.group) continue;
            const g = map.get(o.group) ?? { label: o.groupLabel ?? o.group, icon: undefined, count: 0 };
            g.icon ??= o.groupIcon;
            g.count += 1;
            map.set(o.group, g);
        }
        return map;
    }, [listed]);

    const visible = useMemo(() => {
        const q = remote ? "" : query.trim().toLowerCase();
        const on = filters?.filter((f) => active.includes(f.key)) ?? [];
        return listed.filter((o) =>
            (!q || `${o.label} ${o.value} ${o.searchText ?? ""} ${o.group ?? ""} ${o.groupLabel ?? ""}`.toLowerCase().includes(q))
            && (!group || o.group === group)
            && on.every((f) => f.match(o)));
    }, [listed, query, remote, filters, active, group]);

    /** The list as drawn: pinned rows first, then one section per group in the order the host gave them. */
    const sections = useMemo(() => {
        const pins = new Set(pinned ?? []);
        const top = visible.filter((o) => pins.has(o.value));
        const rest = new Map<string, PickerOption[]>();
        for (const o of visible) {
            if (pins.has(o.value)) continue;
            const key = o.group ?? "";
            const rows = rest.get(key);
            if (rows) rows.push(o);
            else rest.set(key, [o]);
        }
        return { top, rest: [...rest] };
    }, [visible, pinned]);

    const flat = useMemo(() => [...sections.top, ...sections.rest.flatMap(([, rows]) => rows)], [sections]);
    const blocked = (o: PickerOption) => !!o.disabled || (atMax && !selected.has(o.value));
    const enabled = flat.filter((o) => !blocked(o));
    const activeValue = enabled[cursor]?.value;

    const typed = query.trim();
    const custom = isOpen && !!allowCustom && !!typed
        && !options.some((o) => o.value.toLowerCase() === typed.toLowerCase() || o.label.toLowerCase() === typed.toLowerCase())
        && (typeof allowCustom !== "function" || allowCustom(typed));

    const emit = (next: string[]) => {
        if (props.multiple) props.onChange(next);
        else props.onChange(next[0] ?? "");
    };
    const pick = (value: string) => {
        const option = byValue.get(value);
        if (option && blocked(option)) return;
        if (!multiple) {
            emit([value]);
            close();
        } else if (selected.has(value)) emit(values.filter((v) => v !== value));
        else if (!atMax) emit([...values, value]);
    };

    // A list without a search box starts on the current value, as a native select does. With one, nothing is
    // highlighted until an arrow is pressed, and Enter takes the first match.
    const enabledKey = enabled.map((o) => o.value).join("\u0000");
    useEffect(() => {
        if (!isOpen || showSearch) return setCursor(-1);
        const at = enabled.findIndex((o) => selected.has(o.value));
        setCursor(at >= 0 ? at : 0);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, query, group, active, enabledKey, showSearch]);

    const firstSelected = values[0];
    useEffect(() => {
        if (!isOpen) return;
        const timer = setTimeout(() => {
            // WebKit does not focus a pressed button, and without focus the arrows go nowhere.
            // Without a search box the list takes the focus: only it, not a button, may name the highlighted row.
            (showSearch ? inputRef.current : listboxEl())?.focus({ preventScroll: true });
            // With pinned rows the list opens at its top: they are there to be seen first.
            if (firstSelected && !sections.top.length) listRef.current?.querySelector(`[data-model-id="${CSS.escape(firstSelected)}"]`)?.scrollIntoView?.({ block: "nearest" });
        }, 0);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);
    /** An arrow, Home or End was pressed since the panel opened. */
    const moved = useRef(false);
    useEffect(() => {
        if (!isOpen) moved.current = false;
    }, [isOpen]);
    useEffect(() => {
        if (!isOpen || !activeValue || (sections.top.length && !moved.current)) return;
        listRef.current?.querySelector(`[data-model-id="${CSS.escape(activeValue)}"]`)?.scrollIntoView?.({ block: "nearest" });
    }, [activeValue, isOpen]);

    const onKeyDown = (e: KeyboardEvent) => {
        if (disabled || isComposingKey(e)) return;
        // Pins, filters and chips are buttons of their own.
        const onList = e.target === listboxEl();
        if (!onList && e.target !== inputRef.current && e.target !== triggerRef.current) return;
        const last = enabled.length - 1;
        if (!isOpen) {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setOpen(true); }
            return;
        }
        switch (e.key) {
            case "ArrowDown": e.preventDefault(); moved.current = true; return setCursor((i) => Math.min(i + 1, last));
            case "ArrowUp": e.preventDefault(); moved.current = true; return setCursor((i) => (i < 0 ? last : Math.max(i - 1, 0)));
            // In a text box these move the caret, unless a row is already highlighted.
            case "Home": if (!showSearch || cursor >= 0) { e.preventDefault(); moved.current = true; setCursor(0); } return;
            case "End": if (!showSearch || cursor >= 0) { e.preventDefault(); moved.current = true; setCursor(last); } return;
            case "Enter": {
                e.preventDefault();
                const row = enabled[cursor];
                if (row) pick(row.value);
                else if (custom) pick(typed);
                else if (enabled[0]) pick(enabled[0].value);
                return;
            }
            case " ":
                if ((!showSearch || !query) && enabled[cursor]) { e.preventDefault(); pick(enabled[cursor].value); }
                return;
            case "Backspace":
                if (multiple && showSearch && !query && values.length) emit(values.slice(0, -1));
                return;
            case "Tab":
                // The panel is portalled: with nothing of its own to go to, Tab goes on from the trigger.
                if (onList && !e.defaultPrevented && (panelWidth === "anchor" || !panelRef.current?.querySelector("button:not([disabled]):not([tabindex='-1']),input"))) triggerRef.current?.focus();
                if (panelWidth === "anchor") setOpen(false);
        }
    };

    // Pinning moves the row to another section; the keyboard stays on its pin button.
    const pinFocus = useRef<{ value: string; source: HTMLButtonElement } | null>(null);
    useEffect(() => {
        const wanted = pinFocus.current;
        if (!wanted || wanted.source.isConnected) return;
        pinFocus.current = null;
        if (document.activeElement === document.body) listRef.current?.querySelector<HTMLButtonElement>(`button[data-pin-id="${rowId(wanted.value)}"]`)?.focus();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pinned, isOpen]);

    const windowed = canWindow(visible.length);
    const [shownBlocks, setShownBlock] = useShownBlocks();
    const position = useMemo(() => (windowed ? new Map(flat.map((o, i) => [o.value, i + 1])) : null), [windowed, flat]);
    const inDocument = windowed
        ? [...sections.top, ...sections.rest.flatMap(([, rows]) => toBlocks(rows).filter((b) => shownBlocks.has(b[0].value)).flat())]
        : flat;

    // One identity each for the life of the picker: with new ones per render no row could skip a redraw,
    // and every arrow press drew the whole list again.
    const latest = useRef({ pick, onTogglePin });
    useLayoutEffect(() => { latest.current = { pick, onTogglePin }; });
    const selectRow = useCallback((value: string) => latest.current.pick(value), []);
    const pinRow = useCallback((value: string, source: HTMLButtonElement) => {
        pinFocus.current = document.activeElement === source ? { value, source } : null;
        latest.current.onTogglePin?.(value);
    }, []);

    const row = (o: PickerOption, isPinned = false) => (
        <PickerRow
            key={o.value}
            option={o}
            domId={rowId(o.value)}
            position={position?.get(o.value)}
            total={position ? flat.length : undefined}
            selected={selected.has(o.value)}
            active={o.value === activeValue}
            disabled={blocked(o)}
            onSelect={selectRow}
            onPin={onTogglePin ? pinRow : undefined}
            pinned={isPinned}
            pinLabel={isPinned ? L.unpin : L.pin}
            context={[isPinned && L.pinned, o.group && (o.groupLabel ?? o.group)].filter(Boolean).join(", ") || undefined}
        />
    );

    const filterable = (filters?.length ?? 0) > 0 || (groups.size > 1 && options.length > 8);
    const single = multiple ? undefined : byValue.get(values[0]) ?? (values[0] ? { value: values[0], label: values[0] } as PickerOption : undefined);
    const toggle = () => !disabled && setOpen((o) => !o);
    const highlightedId = activeValue ? rowId(activeValue) : undefined;
    const triggerAria = {
        "aria-haspopup": "listbox" as const,
        "aria-expanded": isOpen,
        "aria-controls": isOpen ? listId : undefined,
    };
    const field = cn(
        "flex w-full items-center gap-2 text-left transition-[background-color,border-color,box-shadow] duration-(--dur-fast) ease-(--ease-standard)",
        size === "sm" ? "h-7 rounded-full px-3 text-xs" : "h-9 rounded-full px-3.5 text-sm",
        variant === "field" ? "border border-border bg-card hover:border-edge" : "hover:bg-hover",
        isOpen && (variant === "field" ? "border-edge" : "bg-hover"),
        disabled && "pointer-events-none opacity-50",
    );
    const listbox = {
        id: listId,
        role: "listbox",
        "aria-label": props["aria-label"] ?? L.placeholder,
        "aria-multiselectable": multiple || undefined,
        "aria-activedescendant": showSearch ? undefined : highlightedId,
        tabIndex: -1,
        "aria-owns": inDocument.length || custom ? [...inDocument.map((o) => rowId(o.value)), ...(custom ? [`${uid}-custom`] : [])].join(" ") : `${uid}-empty`,
    };
    const chevron = <Chevron open={isOpen} />;

    // How many chips the field holds at CHIP_FLOOR or wider; the rest are counted in "+N". 0 width = not measured.
    const chipsRef = useRef<HTMLSpanElement>(null);
    const [chipRoom, setChipRoom] = useState(0);
    const measured = !!multiple && variant === "field"; // a ghost field is as wide as its chips
    useLayoutEffect(() => {
        const el = chipsRef.current;
        if (!measured || !el) return;
        const measure = () => setChipRoom(el.clientWidth);
        measure();
        if (typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        return () => observer.disconnect();
    }, [measured]);
    let shownChips = Math.max(0, Math.min(maxChips, values.length));
    const needs = (n: number) => n * CHIP_FLOOR + Math.max(0, n - 1) * CHIP_GAP + (n < values.length ? CHIP_GAP + MORE_ROOM : 0);
    while (chipRoom > 0 && shownChips > 0 && needs(shownChips) > chipRoom) shownChips -= 1;

    return (
        <div ref={rootRef} className={cn("relative", variant === "ghost" ? "w-fit max-w-full" : "w-full", className)} onKeyDown={onKeyDown}>
            {multiple ? (
                <div data-yunui="picker-field" onClick={toggle} className={cn(field, "cursor-pointer gap-1 pr-1.5", values.length > 0 && "pl-1.5", "field-focus-within")}>
                    <span ref={chipsRef} className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden">
                        {values.length === 0 && <span className="truncate text-muted-foreground">{L.placeholder}</span>}
                        {values.slice(0, shownChips).map((value) => {
                            const o = byValue.get(value);
                            const label = o?.label ?? value;
                            return (
                                <span key={value} data-yunui="picker-chip" className={cn("inline-flex min-w-24 shrink items-center justify-between gap-1 rounded-full bg-hover pl-2 text-xs font-medium", size === "sm" ? "h-5" : "h-6")}>
                                    {o?.icon && <Mark>{o.icon}</Mark>}
                                    <span className="min-w-0 max-w-36 truncate">{label}</span>
                                    <IconAction label={L.removeChip(label)} disabled={disabled} onClick={(e) => { e.stopPropagation(); emit(values.filter((v) => v !== value)); }} className={cn("[&_svg]:size-3", size === "sm" && "size-5")}>
                                        <X size={11} aria-hidden />
                                    </IconAction>
                                </span>
                            );
                        })}
                        {values.length > shownChips && (
                            <span title={values.slice(shownChips).map((v) => byValue.get(v)?.label ?? v).join(", ")} className="shrink-0 px-1 text-xs tabular-nums text-muted-foreground">
                                {L.moreCount(values.length - shownChips)}
                            </span>
                        )}
                    </span>
                    {/* The open panel has its own Clear. Hidden, not removed, so the chips do not move. */}
                    {clearable && values.length > 0 && (
                        <IconAction label={L.clearAll} disabled={disabled} className={cn(isOpen && "invisible")} onClick={(e) => { e.stopPropagation(); emit([]); }}>
                            <X size={13} aria-hidden />
                        </IconAction>
                    )}
                    <button
                        ref={triggerRef}
                        id={id}
                        type="button"
                        disabled={disabled}
                        onClick={(e) => { e.stopPropagation(); toggle(); }}
                        aria-label={values.length ? `${props["aria-label"] ?? L.placeholder} (${L.selectedCount(values.length)})` : props["aria-label"] ?? L.placeholder}
                        {...triggerAria}
                        className={cn(miniButton, "hover:bg-transparent")}
                    >
                        {chevron}
                    </button>
                </div>
            ) : (
                <>
                    <button ref={triggerRef} id={id} type="button" disabled={disabled} onClick={toggle} aria-label={props["aria-label"] && (single ? `${props["aria-label"]}: ${single.label}` : props["aria-label"])} {...(triggerMark ? { [`data-${triggerMark}`]: "" } : undefined)} {...triggerAria} className={cn(field, focusRing, clearable && single && "pr-9")}>
                        {single?.icon && <Mark>{single.icon}</Mark>}
                        <span className={cn("min-w-0 flex-1 truncate", single ? "font-medium" : "text-muted-foreground")}>{single?.label ?? L.placeholder}</span>
                        {!(clearable && single) && chevron}
                    </button>
                    {clearable && single && !disabled && (
                        <IconAction label={L.clear} onClick={() => { emit([]); triggerRef.current?.focus(); }} className="absolute right-1.5 top-1/2 -translate-y-1/2">
                            <X size={13} aria-hidden />
                        </IconAction>
                    )}
                </>
            )}

            {isOpen && (
                <FloatingPanel
                    ref={panelRef}
                    anchorRef={rootRef}
                    align={align}
                    boundaryRef={boundaryRef}
                    side={side}
                    matchWidth={panelWidth === "anchor"}
                    tabExits={panelWidth === "anchor"}
                    maxHeightLimit="min(26rem, calc(100dvh - 5rem))"
                    data-yunui={dataYunui}
                    className={cn(pickerPanelClass, panelWidth === "auto" && (grouped ? "w-88 max-w-[calc(100vw-1rem)]" : "w-max min-w-44 max-w-80"))}
                >
                    {header != null && <div className="shrink-0 border-b border-hairline p-1.5">{header}</div>}
                    {showSearch && (
                        <div className="flex h-10 shrink-0 items-center gap-2 border-b border-hairline pl-3 pr-1.5">
                            <Search size={14} aria-hidden className="shrink-0 text-muted-foreground" />
                            <input
                                ref={inputRef}
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder={L.search}
                                aria-label={L.search}
                                role="combobox"
                                aria-autocomplete="list"
                                aria-expanded
                                aria-controls={listId}
                                aria-activedescendant={highlightedId}
                                autoComplete="off"
                                spellCheck={false}
                                // 16px on a phone: iOS zooms the page into any smaller field that takes focus.
                                className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-ui"
                            />
                            {loading
                                ? <span className="inline-flex size-6 items-center justify-center text-muted-foreground"><SpinnerGlyph size={14} /></span>
                                : query && (
                                    <IconAction label={L.clearSearch} onClick={() => { setQuery(""); inputRef.current?.focus(); }}>
                                        <X size={13} aria-hidden />
                                    </IconAction>
                                )}
                            {filterable && (
                                <FilterMenu
                                    menuRef={filterRef}
                                    filters={filters ?? []}
                                    active={active}
                                    onToggle={(key) => setActive((now) => (now.includes(key) ? now.filter((k) => k !== key) : [...now, key]))}
                                    groups={groups}
                                    group={group}
                                    onGroup={(key) => setGroup((now) => (now === key ? null : key))}
                                    onClear={() => { setActive([]); setGroup(null); }}
                                    labels={L}
                                />
                            )}
                        </div>
                    )}
                    <div
                        ref={listRef}
                        {...(onTogglePin ? undefined : listbox)}
                        onMouseMove={() => showSearch && setCursor((i) => (i === -1 ? i : -1))}
                        onScroll={(e) => {
                            const el = e.currentTarget;
                            if (onLoadMore && hasMore && !loading && el.scrollHeight - el.scrollTop - el.clientHeight < 48) onLoadMore();
                        }}
                        // RowBlock corrects the offset itself; the browser doing it too would correct twice.
                        style={windowed ? { overflowAnchor: "none" } : undefined}
                        className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1 outline-none [scrollbar-width:thin]"
                    >
                        {/* A listbox holds options only: with pin buttons in the rows it stands apart and owns them. */}
                        {onTogglePin && <div ref={ownerRef} {...listbox} className="outline-none" />}
                        {sections.top.length > 0 && (
                            <Section title={L.pinned} still>{sections.top.map((o) => row(o, true))}</Section>
                        )}
                        {sections.rest.map(([key, rows], at) => (
                            <Section key={key} title={key && groups.size + (sections.top.length ? 1 : 0) > 1 ? groups.get(key)?.label : undefined}>
                                {windowed
                                    ? toBlocks(rows).map((block, index) => (
                                        <RowBlock
                                            key={block[0].value}
                                            listRef={listRef}
                                            count={block.length}
                                            keep={(at === 0 && index === 0) || block.some((o) => o.value === activeValue || o.value === firstSelected)}
                                            onShown={(shown) => setShownBlock(block[0].value, shown)}
                                        >
                                            {() => block.map((o) => row(o))}
                                        </RowBlock>
                                    ))
                                    : rows.map((o) => row(o))}
                            </Section>
                        ))}
                        {custom && (
                            <button type="button" role="option" aria-selected="false" id={`${uid}-custom`} onClick={() => pick(typed)} className={cn("dropdown-item min-h-8 w-full gap-2 text-left", "focus-ring-inset")}>
                                <Mark><Plus size={14} aria-hidden /></Mark>
                                <span className="min-w-0 flex-1 truncate">{L.create(typed)}</span>
                            </button>
                        )}
                        {visible.length === 0 && !custom && !loading && (
                            <div id={`${uid}-empty`} role="option" aria-disabled="true" aria-selected="false" className="px-3 py-6 text-center text-ui text-muted-foreground">{L.noResults}</div>
                        )}
                        {loading && (
                            <div className="flex justify-center py-3 text-muted-foreground"><SpinnerGlyph size={14} /></div>
                        )}
                    </div>
                    {/* The foot starts where the rows' text does: their --row-x inside the list's 4px. */}
                    {typeof footer === "function"
                        ? visible.length > 0 && <div className="shrink-0 border-t border-hairline px-[calc(var(--row-x)+0.25rem)] py-2 text-xs text-muted-foreground">{footer(visible.length)}</div>
                        : footer != null && <div data-yunui="picker-foot" className="shrink-0 border-t border-hairline px-[calc(var(--row-x)+0.25rem)] py-3">{footer}</div>}
                    {multiple && (
                        <div data-yunui="picker-footer" className="flex h-9 shrink-0 items-center gap-2 border-t border-hairline px-[calc(var(--row-x)+0.25rem)] text-xs text-muted-foreground">
                            <span role="status" className="tabular-nums">{L.selectedCount(values.length)}</span>
                            {atMax && <span className="truncate">{L.maxReached}</span>}
                            {values.length > 0 && (
                                <TextAction onClick={() => emit([])} className="ml-auto">{L.clear}</TextAction>
                            )}
                        </div>
                    )}
                </FloatingPanel>
            )}
        </div>
    );
}

/** The narrowest a chip is drawn (min-w-24), the space between two, and the room "+N" takes. */
const CHIP_FLOOR = 96;
const CHIP_GAP = 4;
const MORE_ROOM = 24;

/** Leading mark in a fixed box, so names line up whatever the host's artwork measures. */
/** A leading icon is decoration: the words beside it are the name. */
function Mark({ children }: { children: ReactNode }) {
    return <span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center overflow-hidden text-muted-foreground [&>*]:max-h-5 [&>*]:max-w-5">{children}</span>;
}

/** \`still\`: the heading scrolls away with its rows, so it never stands over another group as if empty. */
function Section({ title, still, children }: { title?: string; still?: boolean; children: ReactNode }) {
    return (
        <div role="presentation" className="[&+&]:mt-1">
            {title && (
                <div aria-hidden="true" data-yunui="picker-heading" className={cn("truncate bg-popover pl-(--row-x) pr-(--row-x) pb-1 pt-2 text-2xs font-medium text-muted-foreground", !still && "sticky -top-1 z-10")}>{title}</div>
            )}
            {children}
        </div>
    );
}

interface PickerRowProps {
    option: Omit<PickerOption, "value"> & { value: string };
    domId?: string;
    selected?: boolean;
    active?: boolean;
    disabled?: boolean;
    /** Given the row's value, so one function serves every row and an unchanged row is not redrawn. */
    onSelect: (value: string) => void;
    /** Given, the row has a pin button. */
    onPin?: (value: string, source: HTMLButtonElement) => void;
    pinned?: boolean;
    /** Name of the pin button. */
    pinLabel?: string;
    /** Place in the whole list and its length, when only part of the list is in the document. */
    position?: number;
    total?: number;
    /** Read after the row: its group, "Pinned". */
    context?: string;
}

/**
 * One row, and the only place a list row is laid out: the mark; name and short text on the first line;
 * the muted line and the glyphs on the second. A chosen row is marked by the line at its left and by nothing else. Host content is held to these sizes, so a row never grows or wraps.
 */
export const PickerRow = memo(function PickerRow({ option, domId, selected, active, disabled, onSelect, onPin, pinned, pinLabel, position, total, context }: PickerRowProps) {
    const detail = option.description != null && option.description !== false && option.description !== "";
    const marks = option.marks && <span className="flex shrink-0 items-center gap-1 text-muted-foreground [&_*]:text-current [&_svg]:size-3">{option.marks}</span>;
    return (
        <div
            role="presentation"
            data-model-id={option.value}
            data-highlighted={active ? "" : undefined}
            data-lines={detail ? 2 : undefined}
            data-pinned={onPin && pinned ? "" : undefined}
            onClick={disabled ? undefined : () => onSelect(option.value)}
            className={cn(
                // The bar at the left, its hover and its chosen state are the house menu row's.
                "dropdown-item group/row py-0",
                // the pin row sets its own right side: it widens while the pin is out
                onPin && "yunui-pin-row",
                selected && "active",
                disabled ? "pointer-events-none cursor-default opacity-50" : "cursor-pointer",
            )}
        >
            <div
                id={domId}
                role="option"
                aria-selected={!!selected}
                aria-disabled={disabled || undefined}
                aria-posinset={position}
                aria-setsize={total}
                aria-description={context}
                className={cn("flex min-w-0 flex-1 items-center gap-2", detail ? "min-h-11 py-1" : "min-h-8 py-1")}
            >
                {option.icon && <Mark>{option.icon}</Mark>}
                <span className="flex min-w-0 flex-1 flex-col">
                    <span className="flex min-w-0 items-center gap-2">
                        <span title={option.label} className={cn("min-w-0 flex-1 truncate text-ui")}>{option.label}</span>
                        {!detail && marks}
                        {option.meta != null && option.meta !== false && (
                            <span className="max-w-32 shrink-0 truncate text-2xs font-normal tabular-nums text-muted-foreground [&_*]:text-2xs">{option.meta}</span>
                        )}
                    </span>
                    {/* The glyphs share the second line: beside the name they took the room that tells two models apart. */}
                    {detail && (
                        <span className="flex min-w-0 items-center gap-2">
                            <span className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden whitespace-nowrap text-2xs font-normal text-muted-foreground [&_*]:flex-nowrap [&_*]:whitespace-nowrap [&_*]:bg-transparent [&_*]:p-0 [&_*]:text-2xs [&>*]:m-0 [&>*]:min-w-0 [&>*]:truncate [mask-image:linear-gradient(to_right,#000_calc(100%_-_1rem),transparent)]">
                                {typeof option.description === "string" ? <span>{option.description}</span> : option.description}
                            </span>
                            {marks}
                        </span>
                    )}
                </span>
            </div>
            {onPin && (
                <IconAction
                    label={pinLabel ?? ""}
                    data-pin=""
                    data-pin-id={domId}
                    aria-pressed={!!pinned}
                    aria-describedby={domId}
                    onClick={(e) => { e.stopPropagation(); onPin(option.value, e.currentTarget); }}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2"
                >
                    {pinned ? <PinOff aria-hidden /> : <Pin aria-hidden />}
                </IconAction>
            )}
        </div>
    );
}, (before, after) => (Object.keys(after) as (keyof PickerRowProps)[]).every((key) => (key === "option" ? sameData(before.option, after.option) : Object.is(before[key], after[key]))) && Object.keys(before).length === Object.keys(after).length);

function FilterMenu({ menuRef, filters, active, onToggle, groups, group, onGroup, onClear, labels: L }: {
    filters: PickerFilter[];
    active: string[];
    onToggle: (key: string) => void;
    groups: Map<string, { label: string; icon?: ReactNode; count: number }>;
    group: string | null;
    onGroup: (key: string) => void;
    onClear: () => void;
    labels: Required<PickerLabels>;
    menuRef: RefObject<HTMLDivElement | null>;
}) {
    const count = active.length + (group ? 1 : 0);
    const item = (key: string, on: boolean, toggle: () => void, text: ReactNode, mark?: ReactNode, trailing?: ReactNode) => (
        <button key={key} type="button" aria-pressed={on} onClick={toggle} className={cn("dropdown-item h-8 w-full gap-2 text-left", on && "active", "focus-ring-inset")}>
            {mark && <span aria-hidden className="flex size-4 shrink-0 items-center justify-center overflow-hidden [&_*]:text-current">{mark}</span>}
            <span className="min-w-0 flex-1 truncate [&_svg]:text-current">{text}</span>
            {trailing}
        </button>
    );
    return (
        <PopoverPrimitive.Root>
            <PopoverPrimitive.Trigger asChild>
                <IconAction size="md" label={count ? `${L.filters} (${count})` : L.filters} className={cn(count > 0 && "bg-selected text-foreground")}>
                    <ListFilter size={14} aria-hidden />
                </IconAction>
            </PopoverPrimitive.Trigger>
            <PopoverPrimitive.Portal>
                <PopoverPrimitive.Content ref={menuRef} align="end" sideOffset={6} collisionPadding={8} data-yunui="picker-filter-menu" className={cn(pickerPanelClass, "max-h-(--radix-popover-content-available-height) w-56 origin-(--radix-popover-content-transform-origin) outline-none")}>
                    <div className="min-h-0 overflow-y-auto overscroll-contain p-1 [scrollbar-width:thin]">
                        {filters.map((f) => item(f.key, active.includes(f.key), () => onToggle(f.key), f.title ?? f.node ?? f.key, f.title ? f.node : undefined))}
                        {groups.size > 1 && (
                            <>
                                <div className={cn("pb-1 pl-(--row-x) pr-(--row-x) pt-2 text-2xs font-medium text-muted-foreground", filters.length > 0 && "mt-1 border-t border-hairline")}>{L.groups}</div>
                                {[...groups].map(([key, g]) => item(`group:${key}`, group === key, () => onGroup(key), g.label, g.icon, <span className="shrink-0 text-2xs tabular-nums text-muted-foreground">{g.count}</span>))}
                            </>
                        )}
                    </div>
                    {count > 0 && (
                        <div className="shrink-0 border-t border-hairline p-1">{item("clear", false, onClear, L.clearFilters)}</div>
                    )}
                </PopoverPrimitive.Content>
            </PopoverPrimitive.Portal>
        </PopoverPrimitive.Root>
    );
}
