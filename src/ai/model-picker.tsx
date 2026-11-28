"use client";

import {
    memo,
    useCallback,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
    type KeyboardEvent as ReactKeyboardEvent,
    type ReactNode,
    type RefObject,
} from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { Check, Filter, Pin, Search, X } from "lucide-react";
import { cn } from "../lib/cn";
import type { ModelSelectFilter, ModelSelectOption } from "./model-select";

// =====================================================
// MODEL PICKER (internal)
// The shared engine behind ModelSelect and ModelMultiSelect: a search-first
// popover panel (one flat list grouped by `group` with sticky headers, a compact
// filter row or funnel menu, keyboard navigation, combobox/listbox ARIA) and the
// Radix popover shell that portals it. Not part of the public API.
// =====================================================

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Panel widths below this stack `detail` under the name instead of right-aligning it. */
const WIDE_PANEL_PX = 340;
/** Triggers narrower than this hide the muted id/detail next to the selected name. */
const WIDE_TRIGGER_PX = 224;
/** More filters than this collapse into a funnel menu. */
const MAX_INLINE_FILTERS = 3;

/** Live width of an element (0 until measured / when ResizeObserver is absent). */
export function useElementWidth(ref: RefObject<HTMLElement | null>): number {
    const [width, setWidth] = useState(0);
    useIsoLayoutEffect(() => {
        const el = ref.current;
        if (!el) return;
        const read = () => setWidth(Math.round(el.getBoundingClientRect().width));
        read();
        if (typeof ResizeObserver === "undefined") return;
        const ro = new ResizeObserver(read);
        ro.observe(el);
        return () => ro.disconnect();
    });
    return width;
}

export interface PickerLabels {
    search: string;
    clearSearch: string;
    clearFilters: string;
    filters: string;
    pinned: string;
    noResults: string;
    pin: string;
    unpin: string;
    placeholder: string;
    resultCount: (count: number) => string;
}

interface PickerGroup {
    key: string;
    label: string;
    icon: ReactNode;
    options: ModelSelectOption[];
}

const rowDomId = (prefix: string, id: string) =>
    `${prefix}-opt-${Array.from(id, (char) => char.codePointAt(0)!.toString(16)).join("-")}`;

/** Props of the popover shell (Radix content styling + collision-aware placement). */
export const PICKER_CONTENT_STYLE = {
    width: "clamp(18rem, var(--radix-popover-trigger-width), 28rem)",
    maxWidth: "calc(100vw - 1rem)",
    maxHeight: "min(32rem, var(--radix-popover-content-available-height))",
} as const;

export interface PickerPanelProps {
    options: ModelSelectOption[];
    /** Selected ids (single: at most one). */
    selected: ReadonlySet<string>;
    multi: boolean;
    /** Multi only: every unselected row is blocked (the `max` cap). */
    atMax?: boolean;
    onPick: (id: string) => void;
    pinned?: string[];
    onTogglePin?: (id: string) => void;
    filters?: ModelSelectFilter[];
    labels: PickerLabels;
    renderHeader?: () => ReactNode;
    renderFooter?: (count: number) => ReactNode;
    /** Multi: group-level "select all" (omit to hide). */
    onToggleGroup?: (options: ModelSelectOption[]) => void;
    groupAllSelected?: (options: ModelSelectOption[]) => boolean;
    selectAllLabel?: string;
    /** Multi: the persistent footer bar (count + note + actions). */
    footer?: { status: string; note?: string; actions?: ReactNode };
    /** Multi: Backspace in an empty search removes the last chip. */
    onBackspaceEmpty?: () => void;
    /** Bump to clear the search + filters without remounting. */
    resetKey?: string | number;
    /** Escape inside the panel. */
    onEscape: () => void;
    /** Unique id prefix per instance, e.g. `yunui-ms-:r1:`. */
    idPrefix: string;
    dataYunui: string;
}

export function PickerPanel({
    options,
    selected,
    multi,
    atMax,
    onPick,
    pinned,
    onTogglePin,
    filters,
    labels: L,
    renderHeader,
    renderFooter,
    onToggleGroup,
    groupAllSelected,
    selectAllLabel,
    footer,
    onBackspaceEmpty,
    resetKey,
    onEscape,
    idPrefix,
    dataYunui,
}: PickerPanelProps) {
    const listboxId = `${idPrefix}-listbox`;
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const [search, setSearch] = useState("");
    const [activeFilters, setActiveFilters] = useState<string[]>([]);
    const [activeIndex, setActiveIndex] = useState(-1);
    const panelWidth = useElementWidth(panelRef);
    const wide = panelWidth === 0 || panelWidth >= WIDE_PANEL_PX;
    const domId = useCallback((id: string) => rowDomId(idPrefix, id), [idPrefix]);

    useEffect(() => {
        setSearch("");
        setActiveFilters([]);
    }, [resetKey]);

    // Search-first: focus the input at once, then bring the selection into view.
    useEffect(() => {
        inputRef.current?.focus({ preventScroll: true });
        const t = setTimeout(() => {
            const first = options.find((o) => selected.has(o.id));
            if (first && listRef.current) {
                listRef.current
                    .querySelector<HTMLElement>(`[data-model-id="${CSS.escape(first.id)}"]`)
                    ?.scrollIntoView({ block: "nearest" });
            }
        }, 50);
        return () => clearTimeout(t);
        // Mount-only on purpose: later selection changes must not scroll the list.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const pinnedSet = useMemo(() => new Set(pinned ?? []), [pinned]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        const active = filters?.filter((f) => activeFilters.includes(f.key)) ?? [];
        return options.filter((o) => {
            if (q && !`${o.label} ${o.searchText ?? ""} ${o.group}`.toLowerCase().includes(q)) return false;
            return active.every((f) => f.match(o));
        });
    }, [options, search, activeFilters, filters]);

    const { pinnedList, groups } = useMemo(() => {
        const pinnedOut: ModelSelectOption[] = [];
        const map = new Map<string, PickerGroup>();
        for (const o of filtered) {
            if (pinnedSet.has(o.id)) { pinnedOut.push(o); continue; }
            let g = map.get(o.group);
            if (!g) {
                g = { key: o.group, label: o.groupLabel ?? o.group, icon: o.groupIcon, options: [] };
                map.set(o.group, g);
            }
            if (o.groupLabel) g.label = o.groupLabel;
            if (o.groupIcon && !g.icon) g.icon = o.groupIcon;
            g.options.push(o);
        }
        return { pinnedList: pinnedOut, groups: [...map.values()] };
    }, [filtered, pinnedSet]);

    const flat = useMemo(() => [...pinnedList, ...groups.flatMap((g) => g.options)], [pinnedList, groups]);
    const navigable = useMemo(
        () => flat.filter((o) => !o.disabled && !(multi && atMax && !selected.has(o.id))),
        [flat, multi, atMax, selected],
    );

    // -1 = no keyboard highlight yet: it only appears once the user arrows, so it never
    // sits on the top row by default or fights the pointer hover.
    useEffect(() => { setActiveIndex(-1); }, [search, activeFilters, navigable.length]);
    const activeId = navigable[activeIndex]?.id;
    useEffect(() => {
        if (!activeId || !listRef.current) return;
        listRef.current
            .querySelector<HTMLElement>(`[data-model-id="${CSS.escape(activeId)}"]`)
            ?.scrollIntoView({ block: "nearest" });
    }, [activeId]);

    // Keep keyboard focus on a pin button across the regroup its own toggle causes.
    const pinFocusRef = useRef<{ id: string; source: HTMLButtonElement } | null>(null);
    useEffect(() => {
        const request = pinFocusRef.current;
        if (!request) return;
        if (request.source.isConnected) return;
        pinFocusRef.current = null;
        if (document.activeElement === document.body) {
            listRef.current?.querySelector<HTMLButtonElement>(`button[data-pin-id="${domId(request.id)}"]`)?.focus();
        }
    }, [pinned, domId]);
    const togglePin = (id: string, source: HTMLButtonElement) => {
        pinFocusRef.current = document.activeElement === source ? { id, source } : null;
        onTogglePin?.(id);
    };

    const move = (to: (i: number, n: number) => number) => {
        if (!navigable.length) return;
        setActiveIndex((i) => to(i, navigable.length));
    };
    const onSearchKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
        switch (e.key) {
            case "ArrowDown":
                e.preventDefault();
                move((i, n) => Math.min(i + 1, n - 1));
                break;
            case "ArrowUp":
                e.preventDefault();
                move((i, n) => (i < 0 ? n - 1 : Math.max(i - 1, 0)));
                break;
            case "PageDown":
                e.preventDefault();
                move((i, n) => Math.min(Math.max(i, 0) + 8, n - 1));
                break;
            case "PageUp":
                e.preventDefault();
                move((i) => Math.max(i - 8, 0));
                break;
            case "Home":
                if (search === "") { e.preventDefault(); move(() => 0); }
                break;
            case "End":
                if (search === "") { e.preventDefault(); move((_, n) => n - 1); }
                break;
            case "Enter": {
                e.preventDefault();
                // Single: no highlight -> the top result. Multi: only while searching, so a stray
                // Enter on a fresh panel never toggles a row.
                const o = navigable[activeIndex] ?? (!multi || search.trim() ? navigable[0] : undefined);
                if (o) onPick(o.id);
                break;
            }
            case " ":
                // Multi: Space toggles the highlighted row while the search is empty; once text
                // is typed it stays a space character.
                if (multi && activeIndex >= 0 && search === "") {
                    e.preventDefault();
                    const o = navigable[activeIndex];
                    if (o) onPick(o.id);
                }
                break;
            case "Backspace":
                if (multi && search === "" && onBackspaceEmpty) { e.preventDefault(); onBackspaceEmpty(); }
                break;
            case "Escape":
                e.preventDefault();
                onEscape();
                break;
        }
    };

    const toggleFilter = (key: string) =>
        setActiveFilters((p) => (p.includes(key) ? p.filter((k) => k !== key) : [...p, key]));
    const hasFilters = !!filters && filters.length > 0;
    const inlineFilters = hasFilters && filters.length <= MAX_INLINE_FILTERS;
    const menuFilters = hasFilters && filters.length > MAX_INLINE_FILTERS;

    const rowProps = (o: ModelSelectOption, isPinned: boolean) => ({
        domId: domId(o.id),
        option: o,
        active: o.id === activeId,
        selected: selected.has(o.id),
        blocked: !!multi && !!atMax && !selected.has(o.id),
        multi,
        wide,
        pinned: isPinned,
        isPinnable: !!onTogglePin,
        pinLabel: L.pin,
        unpinLabel: L.unpin,
        pinnedLabel: L.pinned,
        onSelect: () => onPick(o.id),
        onTogglePin: (source: HTMLButtonElement) => togglePin(o.id, source),
    });

    const iconBtn =
        "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";

    return (
        <div ref={panelRef} data-yunui={dataYunui} className="flex min-h-0 flex-1 flex-col">
            {renderHeader && <div className="border-b border-border/60 p-2">{renderHeader()}</div>}

            {/* Search-first: a borderless input line, Raycast style. */}
            <div className="flex items-center gap-2 border-b border-border/60 px-3">
                <Search size={15} aria-hidden="true" className="shrink-0 text-muted-foreground" />
                <input
                    ref={inputRef}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={onSearchKeyDown}
                    placeholder={L.search}
                    aria-label={L.search}
                    role="combobox"
                    aria-expanded="true"
                    aria-haspopup="listbox"
                    aria-autocomplete="list"
                    aria-controls={listboxId}
                    aria-activedescendant={activeId != null ? domId(activeId) : undefined}
                    autoComplete="off"
                    spellCheck={false}
                    // 16px on mobile: iOS Safari zooms the page when a focused input is under 16px.
                    className="h-11 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground md:text-sm"
                />
                {search && (
                    <button type="button" onClick={() => { setSearch(""); inputRef.current?.focus(); }} title={L.clearSearch} aria-label={L.clearSearch} className={iconBtn}>
                        <X size={13} aria-hidden="true" />
                    </button>
                )}
                {menuFilters && (
                    <FilterMenu filters={filters} active={activeFilters} onToggle={toggleFilter} onClear={() => setActiveFilters([])} labels={L} />
                )}
            </div>

            {inlineFilters && (
                <div className="flex flex-wrap items-center gap-1 border-b border-border/60 px-2.5 py-1.5">
                    {filters.map((f) => (
                        <FilterChip key={f.key} filter={f} on={activeFilters.includes(f.key)} onToggle={() => toggleFilter(f.key)} />
                    ))}
                    {activeFilters.length > 0 && (
                        <button type="button" onClick={() => setActiveFilters([])} className="ml-auto inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-xs text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
                            <X size={11} aria-hidden="true" />
                            {L.clearFilters}
                        </button>
                    )}
                </div>
            )}
            {menuFilters && activeFilters.length > 0 && (
                <div className="flex flex-wrap items-center gap-1 border-b border-border/60 px-2.5 py-1.5">
                    {filters.filter((f) => activeFilters.includes(f.key)).map((f) => (
                        <FilterChip key={f.key} filter={f} on onToggle={() => toggleFilter(f.key)} />
                    ))}
                    <button type="button" onClick={() => setActiveFilters([])} className="ml-auto inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-xs text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <X size={11} aria-hidden="true" />
                        {L.clearFilters}
                    </button>
                </div>
            )}

            <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain pb-1">
                {/* The accessible listbox owns only option nodes. Pin buttons and group controls stay
                    outside that composite, while the visual rows share one scroll container. */}
                <div
                    id={listboxId}
                    role="listbox"
                    aria-label={L.placeholder}
                    aria-multiselectable={multi || undefined}
                    aria-owns={flat.length ? flat.map((o) => domId(o.id)).join(" ") : `${listboxId}-empty`}
                />
                {pinnedList.length > 0 && (
                    <div role="presentation">
                        <GroupHeader icon={<Pin size={11} aria-hidden="true" />} label={L.pinned} count={pinnedList.length} />
                        {pinnedList.map((o) => <PickerRow key={o.id} {...rowProps(o, true)} />)}
                    </div>
                )}
                {groups.map((g) => (
                    <div key={g.key} role="presentation">
                        <GroupHeader
                            icon={g.icon}
                            label={g.label}
                            count={g.options.length}
                            action={
                                multi && onToggleGroup && g.options.some((o) => !o.disabled) ? (
                                    <button
                                        type="button"
                                        onClick={() => onToggleGroup(g.options)}
                                        aria-label={`${selectAllLabel}: ${g.label}`}
                                        className="rounded-md px-1.5 py-0.5 text-xs font-normal text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        {groupAllSelected?.(g.options) ? <Check size={12} aria-hidden="true" /> : selectAllLabel}
                                    </button>
                                ) : undefined
                            }
                        />
                        {g.options.map((o) => <PickerRow key={o.id} {...rowProps(o, false)} />)}
                    </div>
                ))}
                {filtered.length === 0 && (
                    <div id={`${listboxId}-empty`} role="option" aria-disabled="true" aria-selected="false" className="flex flex-col items-center gap-2 px-4 py-9 text-center text-muted-foreground">
                        <Search size={20} aria-hidden="true" className="opacity-40" />
                        <p className="text-sm">{L.noResults}</p>
                    </div>
                )}
            </div>

            {renderFooter && filtered.length > 0 && (
                <div className="border-t border-border/60 px-3 py-2 text-xs text-muted-foreground">{renderFooter(filtered.length)}</div>
            )}
            {footer ? (
                <div data-yunui="model-multi-select-footer" className="flex items-center gap-2 border-t border-border/60 bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground">
                    <span role="status" aria-live="polite" className="tabular-nums">
                        {footer.status}
                        <span className="sr-only">{`, ${L.resultCount(filtered.length)}`}</span>
                    </span>
                    {footer.note && <span className="min-w-0 flex-1 truncate text-warning">{footer.note}</span>}
                    {footer.actions && <span className="ml-auto flex shrink-0 items-center gap-1">{footer.actions}</span>}
                </div>
            ) : (
                <span role="status" aria-live="polite" className="sr-only">{L.resultCount(filtered.length)}</span>
            )}
        </div>
    );
}

function GroupHeader({ icon, label, count, action }: { icon?: ReactNode; label: string; count: number; action?: ReactNode }) {
    return (
        <div aria-hidden={action ? undefined : "true"} className="sticky top-0 z-10 flex h-7 items-center gap-1.5 bg-popover px-3 text-xs font-medium text-muted-foreground">
            {icon && <span aria-hidden="true" className="inline-flex shrink-0 items-center [&>*]:max-h-3.5 [&>*]:max-w-3.5">{icon}</span>}
            <span className="truncate">{label}</span>
            <span className="tabular-nums font-normal opacity-70">{count}</span>
            {action && <span className="ml-auto">{action}</span>}
        </div>
    );
}

function FilterChip({ filter, on, onToggle }: { filter: ModelSelectFilter; on: boolean; onToggle: () => void }) {
    return (
        <button
            type="button"
            title={filter.title}
            aria-label={filter.title}
            aria-pressed={on}
            onClick={onToggle}
            className={cn(
                "inline-flex h-6 shrink-0 items-center gap-1 rounded-md border px-1.5 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                on
                    ? "border-primary/40 bg-primary/10 text-foreground"
                    : "border-border text-muted-foreground hover:bg-foreground/5 hover:text-foreground",
            )}
        >
            <span className="inline-flex items-center [&>*]:max-h-3.5">{filter.node}</span>
            {filter.title && <span aria-hidden="true">{filter.title}</span>}
        </button>
    );
}

function FilterMenu({
    filters,
    active,
    onToggle,
    onClear,
    labels: L,
}: {
    filters: ModelSelectFilter[];
    active: string[];
    onToggle: (key: string) => void;
    onClear: () => void;
    labels: PickerLabels;
}) {
    return (
        <PopoverPrimitive.Root>
            <PopoverPrimitive.Trigger asChild>
                <button
                    type="button"
                    title={L.filters}
                    aria-label={active.length ? `${L.filters} (${active.length})` : L.filters}
                    className={cn(
                        "relative inline-flex size-7 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        active.length ? "text-foreground" : "text-muted-foreground",
                    )}
                >
                    <Filter size={14} aria-hidden="true" />
                    {active.length > 0 && (
                        <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 inline-flex min-w-3.5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium leading-3.5 text-primary-foreground tabular-nums">
                            {active.length}
                        </span>
                    )}
                </button>
            </PopoverPrimitive.Trigger>
            <PopoverPrimitive.Portal>
                <PopoverPrimitive.Content
                    align="end"
                    sideOffset={6}
                    collisionPadding={8}
                    data-yunui="model-picker-filter-menu"
                    className="yunui-pop-in z-50 w-52 origin-(--radix-popover-content-transform-origin) rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg shadow-black/5 outline-none"
                >
                    {filters.map((f) => {
                        const on = active.includes(f.key);
                        return (
                            <button
                                key={f.key}
                                type="button"
                                aria-pressed={on}
                                onClick={() => onToggle(f.key)}
                                className="flex h-8 w-full items-center gap-2 rounded-lg px-2 text-left text-sm outline-none transition-colors hover:bg-foreground/5 focus-visible:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <span className="inline-flex size-4 shrink-0 items-center justify-center [&>*]:max-h-4 [&>*]:max-w-4">{f.node}</span>
                                <span className="min-w-0 flex-1 truncate">{f.title ?? f.key}</span>
                                {on && <Check size={14} aria-hidden="true" className="shrink-0 text-primary" />}
                            </button>
                        );
                    })}
                    {active.length > 0 && (
                        <button type="button" onClick={onClear} className="mt-1 flex h-8 w-full items-center gap-2 rounded-lg border-t border-border/60 px-2 text-left text-xs text-muted-foreground outline-none transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                            <X size={12} aria-hidden="true" />
                            {L.clearFilters}
                        </button>
                    )}
                </PopoverPrimitive.Content>
            </PopoverPrimitive.Portal>
        </PopoverPrimitive.Root>
    );
}

interface PickerRowProps {
    option: ModelSelectOption;
    selected: boolean;
    active: boolean;
    blocked: boolean;
    multi: boolean;
    wide: boolean;
    domId: string;
    pinned: boolean;
    isPinnable: boolean;
    pinLabel: string;
    unpinLabel: string;
    pinnedLabel: string;
    onSelect: () => void;
    onTogglePin: (source: HTMLButtonElement) => void;
}

const PickerRow = memo(function PickerRow({
    option, selected, active, blocked, multi, wide, domId, pinned, isPinnable, pinLabel, unpinLabel, pinnedLabel, onSelect, onTogglePin,
}: PickerRowProps) {
    const dead = option.disabled || blocked;
    const detail = option.detail != null && option.detail !== false ? (
        <div
            // The name keeps its width first: the detail gives way 4x faster when the row is tight.
            style={wide ? { flexShrink: 4 } : undefined}
            className={cn("min-w-0 truncate font-mono text-xs text-muted-foreground", wide ? "ml-auto max-w-[55%] text-right" : "w-full")}
        >{option.detail}</div>
    ) : null;
    const nameLine = (
        <div className="flex min-w-0 items-center gap-1.5">
            <span className="truncate text-sm font-medium">{option.label}</span>
            {option.badges != null && option.badges !== false && (
                <span className="inline-flex shrink-0 items-center gap-1 opacity-60">{option.badges}</span>
            )}
        </div>
    );
    return (
        <div
            data-model-id={option.id}
            role="presentation"
            onClick={dead ? undefined : onSelect}
            style={{ scrollMarginTop: "1.75rem" }}
            className={cn(
                "group relative mx-1 flex items-center gap-1 rounded-lg px-2 transition-colors",
                dead ? "cursor-not-allowed opacity-50" : "cursor-pointer",
                selected && !multi && "bg-primary/10",
                // Pointer hover and keyboard highlight stay distinct: hover is a light wash,
                // the keyboard row gets a stronger fill plus an inset ring.
                !dead && !active && "hover:bg-foreground/5",
                active && "bg-foreground/10 ring-1 ring-inset ring-ring/60",
            )}
        >
            <div
                id={domId}
                role="option"
                aria-selected={selected}
                aria-description={`${pinned ? `${pinnedLabel}, ` : ""}${option.groupLabel ?? option.group}`}
                aria-disabled={dead || undefined}
                className={cn("flex min-w-0 flex-1 items-center gap-2.5 py-1.5", wide ? "min-h-8" : "min-h-9")}
            >
                {multi && (
                    <span
                        aria-hidden="true"
                        className={cn(
                            "inline-flex size-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors",
                            selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background",
                        )}
                    >
                        {selected && <Check size={11} strokeWidth={3} />}
                    </span>
                )}
                {option.icon != null && option.icon !== false && (
                    <span className="inline-flex size-6 shrink-0 items-center justify-center [&>*]:max-h-full [&>*]:max-w-full">{option.icon}</span>
                )}
                {wide ? (
                    <>
                        {nameLine}
                        {detail}
                    </>
                ) : (
                    <div className="flex min-w-0 flex-1 flex-col">
                        {nameLine}
                        {detail}
                    </div>
                )}
                {option.meta != null && option.meta !== false && (
                    <div className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">{option.meta}</div>
                )}
                {!multi && (
                    <span aria-hidden="true" className="inline-flex size-4 shrink-0 items-center justify-center text-primary">
                        {selected && <Check size={15} strokeWidth={2.5} />}
                    </span>
                )}
            </div>
            {isPinnable && (
                <button
                    type="button"
                    data-pin-id={domId}
                    aria-pressed={pinned}
                    aria-describedby={domId}
                    aria-label={pinned ? unpinLabel : pinLabel}
                    onClick={(e) => { e.stopPropagation(); onTogglePin(e.currentTarget); }}
                    className={cn(
                        "inline-flex size-6 shrink-0 items-center justify-center rounded-md outline-none transition-[color,background-color,opacity] focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring hover:bg-foreground/10 hover:text-foreground",
                        pinned ? "text-foreground opacity-100" : "text-muted-foreground opacity-0 group-hover:opacity-100 max-lg:opacity-60",
                    )}
                >
                    <Pin size={13} aria-hidden="true" className={pinned ? "fill-current" : ""} />
                </button>
            )}
        </div>
    );
});

/** Radix content wrapper shared by both pickers. */
export function PickerContent({
    align,
    rootRef,
    ariaLabel,
    dataYunui,
    children,
}: {
    align: "start" | "end";
    rootRef: RefObject<HTMLElement | null>;
    ariaLabel: string;
    dataYunui: string;
    children: ReactNode;
}) {
    return (
        <PopoverPrimitive.Portal>
            <PopoverPrimitive.Content
                side="bottom"
                align={align}
                sideOffset={6}
                collisionPadding={8}
                aria-label={ariaLabel}
                data-yunui={dataYunui}
                style={PICKER_CONTENT_STYLE}
                onOpenAutoFocus={(e) => e.preventDefault()}
                onInteractOutside={(e) => {
                    // A press on the picker's own trigger/chips is handled by the trigger itself.
                    const t = e.target as Node | null;
                    if (t && rootRef.current?.contains(t)) e.preventDefault();
                }}
                className="yunui-pop-in z-50 flex origin-(--radix-popover-content-transform-origin) flex-col overflow-hidden rounded-xl border border-border bg-popover text-sm text-popover-foreground shadow-lg shadow-black/5 outline-none"
            >
                {children}
            </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
    );
}

export { WIDE_TRIGGER_PX };
