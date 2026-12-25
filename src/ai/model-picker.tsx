"use client";

import { isComposingKey } from "../lib/composing";
import { useState, useMemo, useRef, useEffect, useId, memo, type ReactNode, type RefObject } from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { Search, Pin, X, Sparkles, Check, Filter } from "lucide-react";
import { cn } from "../lib/cn";
import { FloatingPanel } from "../lib/floating-panel";
import { useDismissOnOutside } from "../lib/hooks";
import { canWindow, RowBlock, toBlocks, useShownBlocks } from "../lib/windowed-rows";
import { HScrollRow } from "./h-scroll-row";
import type { ModelSelectFilter, ModelSelectOption } from "./model-select";

// =====================================================
// MODEL PICKER SHELL
// The panel machinery shared by ModelSelect and ModelMultiSelect: an absolutely
// positioned popover under the trigger with a search box (funnel for the capability
// filters), the provider tab strip, a pinned section, grouped two-line rows with a
// selection bar and check mark, combobox/listbox keyboard navigation and an optional
// footer. The look is ModelSelect's original one; the two wrappers only supply the trigger.
// =====================================================

export interface PickerLabels {
    placeholder: string;
    search: string;
    clearSearch: string;
    clearFilters: string;
    all: string;
    filters: string;
    pinned: string;
    noResults: string;
    pin: string;
    unpin: string;
}

export interface PickerTriggerContext {
    isOpen: boolean;
    setIsOpen: (open: boolean | ((open: boolean) => boolean)) => void;
    triggerRef: RefObject<HTMLButtonElement | null>;
    listboxId: string;
}

export interface PickerShellProps {
    options: ModelSelectOption[];
    selected: ReadonlySet<string>;
    multi: boolean;
    /** Multi only: the selection cap is reached, unselected rows are blocked. */
    atMax?: boolean;
    /** Single: choose and close. Multi: toggle and stay open. */
    onPick: (id: string) => void;
    className?: string;
    labels: PickerLabels;
    pinned?: string[];
    onTogglePin?: (id: string) => void;
    filters?: ModelSelectFilter[];
    renderHeader?: () => ReactNode;
    renderFooter?: (count: number) => ReactNode;
    /** Multi: a count + actions bar under the list. */
    footer?: { status: string; note?: string; actions?: ReactNode };
    filterResetKey?: string | number;
    align?: "start" | "end";
    disabled?: boolean;
    onBackspaceEmpty?: () => void;
    idPrefix: string;
    dataYunui: string;
    renderTrigger: (ctx: PickerTriggerContext) => ReactNode;
}

export function PickerShell({
    options,
    selected,
    multi,
    atMax,
    onPick,
    className,
    labels: L,
    pinned,
    onTogglePin,
    filters,
    renderHeader,
    renderFooter,
    footer,
    filterResetKey,
    align = "start",
    disabled,
    onBackspaceEmpty,
    idPrefix,
    dataYunui,
    renderTrigger,
}: PickerShellProps) {
    const [isOpenState, setIsOpen] = useState(false);
    const isOpen = isOpenState && !disabled;
    const instanceId = useId();
    const listboxId = `${idPrefix}-listbox`;
    const [search, setSearch] = useState("");
    const [activeGroup, setActiveGroup] = useState<string | null>(null);
    const [activeFilters, setActiveFilters] = useState<string[]>([]);
    // Clear search + provider/capability filters when the consumer bumps filterResetKey (e.g. a
    // browse-mode switch swapped the whole option set). Done as an effect, not a remount, so the
    // open panel keeps its position/focus and never flashes an empty "no results" from a stale filter.
    useEffect(() => {
        setSearch("");
        setActiveFilters([]);
        setActiveGroup(null);
    }, [filterResetKey]);
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        if (!isOpen) return;
        const onEscape = (event: KeyboardEvent) => {
            if (event.key !== "Escape" || isComposingKey(event)) return;
            // A filter menu open inside the panel closes first.
            if ((event.target as HTMLElement | null)?.closest?.("[data-yunui=model-picker-filter-menu]")) return;
            event.preventDefault();
            event.stopPropagation();
            setIsOpen(false);
            requestAnimationFrame(() => triggerRef.current?.focus());
        };
        window.addEventListener("keydown", onEscape, true);
        return () => window.removeEventListener("keydown", onEscape, true);
    }, [isOpen]);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const pinFocusRef = useRef<{ id: string; source: HTMLButtonElement } | null>(null);
    const rowDomId = (id: string) => `${idPrefix}-${instanceId}-opt-${Array.from(id, (char) => char.codePointAt(0)!.toString(16)).join("-")}`;
    useEffect(() => {
        const request = pinFocusRef.current;
        if (!request) return;
        if (!isOpen) { pinFocusRef.current = null; return; }
        if (request.source.isConnected) return;
        pinFocusRef.current = null;
        if (document.activeElement === document.body) {
            listRef.current?.querySelector<HTMLButtonElement>(`button[data-pin-id="${rowDomId(request.id)}"]`)?.focus();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pinned, isOpen]);
    const togglePin = (id: string, source: HTMLButtonElement) => {
        pinFocusRef.current = document.activeElement === source ? { id, source } : null;
        onTogglePin?.(id);
    };
    // The panel is a FloatingPanel (portaled to body, fixed to the trigger rect), so a clipping
    // ancestor cannot cut it; a press inside it is not an outside press.
    const insideRefs = useMemo(() => [panelRef], []);
    const pinnedSet = useMemo(() => new Set(pinned ?? []), [pinned]);

    // Escape is handled separately above (it also restores focus to the trigger).
    useDismissOnOutside(isOpen, () => setIsOpen(false), rootRef, { escape: false, extraRefs: insideRefs });

    // On open: focus the search and bring the first selected row into view.
    const firstSelected = useMemo(() => [...selected][0], [selected]);
    useEffect(() => {
        if (!isOpen) return;
        const t = setTimeout(() => {
            inputRef.current?.focus();
            if (firstSelected && listRef.current) {
                const el = listRef.current.querySelector<HTMLElement>(`[data-model-id="${CSS.escape(firstSelected)}"]`);
                // Do not centre a selection that is already visible. On compact
                // screens that needlessly moves the first row under the sticky
                // group header, leaving a clipped half-row at the top edge.
                el?.scrollIntoView({ block: "nearest" });
            }
        }, 50);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    // Providers (groups) sorted by descending count.
    const groups = useMemo(() => {
        const counts: Record<string, number> = Object.create(null);
        for (const o of options) counts[o.group] = (counts[o.group] || 0) + 1;
        return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([g]) => g);
    }, [options]);
    const groupLabel = useMemo(() => {
        const m: Record<string, string> = Object.create(null);
        for (const o of options) if (o.groupLabel) m[o.group] = o.groupLabel;
        return m;
    }, [options]);
    const groupIcon = useMemo(() => {
        const m: Record<string, ReactNode> = Object.create(null);
        for (const o of options) if (o.groupIcon && !(o.group in m)) m[o.group] = o.groupIcon;
        return m;
    }, [options]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return options.filter((o) => {
            if (q) {
                const hay = `${o.label} ${o.searchText ?? ""} ${o.group}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            if (activeGroup && o.group !== activeGroup) return false;
            if (activeFilters.length && filters) {
                const fs = filters.filter((f) => activeFilters.includes(f.key));
                if (!fs.every((f) => f.match(o))) return false;
            }
            return true;
        });
    }, [options, search, activeGroup, activeFilters, filters]);

    const pinnedList = useMemo(() => filtered.filter((o) => pinnedSet.has(o.id)), [filtered, pinnedSet]);
    const grouped = useMemo(() => {
        const acc: Record<string, ModelSelectOption[]> = Object.create(null);
        for (const o of filtered) {
            if (pinnedSet.has(o.id)) continue;
            (acc[o.group] ??= []).push(o);
        }
        return acc;
    }, [filtered, pinnedSet]);

    const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
        const el = e.currentTarget;
        const atTop = el.scrollTop <= 1;
        const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
        if ((atTop && e.deltaY < 0) || (atBottom && e.deltaY > 0)) e.preventDefault();
    };

    const closeAndRestoreFocus = () => {
        setIsOpen(false);
        requestAnimationFrame(() => triggerRef.current?.focus());
    };

    // Keyboard navigation (combobox + listbox a11y): the search input keeps DOM
    // focus and drives a highlighted row via aria-activedescendant, so Arrow keys
    // move through results and Enter selects — without tabbing through every row.
    const flatOptions = useMemo(() => {
        const out: ModelSelectOption[] = [...pinnedList];
        for (const opts of Object.values(grouped)) out.push(...opts);
        return out;
    }, [pinnedList, grouped]);
    const isBlocked = (o: ModelSelectOption) => !!o.disabled || (multi && !!atMax && !selected.has(o.id));
    const enabledOptions = useMemo(
        () => flatOptions.filter((o) => !o.disabled && !(multi && atMax && !selected.has(o.id))),
        [flatOptions, multi, atMax, selected],
    );
    const select = (id: string) => {
        const option = options.find((item) => item.id === id);
        if (!option || isBlocked(option)) return;
        onPick(id);
        if (!multi) closeAndRestoreFocus();
    };
    // -1 = no keyboard highlight yet. The ring only appears once the user
    // actually arrow-keys, so it never sits on the top row by default or fights
    // the mouse hover state.
    const [activeIndex, setActiveIndex] = useState(-1);
    // Reset the highlight whenever the visible set changes or the panel opens.
    // (keyed by the ids so toggling a row in a multi picker keeps the highlight where it is)
    const enabledKey = enabledOptions.map((o) => o.id).join("\u0000");
    useEffect(() => { setActiveIndex(-1); }, [isOpen, search, activeGroup, activeFilters, enabledKey]);
    // Pointer use cedes the highlight back to hover (avoids a stuck ring +
    // hover fill showing at once).
    const clearActiveOnPointer = () => setActiveIndex((i) => (i === -1 ? i : -1));
    // Keep the highlighted row scrolled into view.
    useEffect(() => {
        const id = enabledOptions[activeIndex]?.id;
        if (!isOpen || !id || !listRef.current) return;
        listRef.current
            .querySelector<HTMLElement>(`[data-model-id="${CSS.escape(id)}"]`)
            ?.scrollIntoView({ block: "nearest" });
    }, [activeIndex, isOpen, enabledOptions]);
    const activeId = enabledOptions[activeIndex]?.id;
    const onSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (isComposingKey(e)) return;
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIndex((i) => Math.min(i + 1, enabledOptions.length - 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            // From "no selection" (-1), Up jumps to the last row.
            setActiveIndex((i) => (i < 0 ? enabledOptions.length - 1 : Math.max(i - 1, 0)));
        } else if (e.key === "Enter") {
            e.preventDefault();
            // No row highlighted yet → Enter takes the top result (classic combobox).
            const o = enabledOptions[activeIndex] ?? enabledOptions[0];
            if (o) select(o.id);
        } else if (e.key === " " && !search && activeIndex >= 0) {
            e.preventDefault();
            const o = enabledOptions[activeIndex];
            if (o) select(o.id);
        } else if (e.key === "Backspace" && !search && onBackspaceEmpty) {
            onBackspaceEmpty();
        } else if (e.key === "Escape") {
            e.preventDefault();
            closeAndRestoreFocus();
        }
    };

    const toggleFilter = (key: string) =>
        setActiveFilters((p) => (p.includes(key) ? p.filter((k) => k !== key) : [...p, key]));
    const hasFilters = !!filters && filters.length > 0;

    // A catalogue of thousands: only the rows near the viewport are in the document.
    const windowed = canWindow(filtered.length);
    const [shownBlocks, setShownBlock] = useShownBlocks();
    const position = useMemo(
        () => (windowed ? new Map(flatOptions.map((o, i) => [o.id, i + 1])) : null),
        [windowed, flatOptions],
    );
    const mountedOptions = windowed
        ? [...pinnedList, ...Object.values(grouped).flatMap((opts) => toBlocks(opts).filter((b) => shownBlocks.has(b[0].id)).flat())]
        : flatOptions;

    const rowProps = (o: ModelSelectOption, isPinned: boolean) => ({
        domId: rowDomId(o.id),
        position: position?.get(o.id),
        total: position ? flatOptions.length : undefined,
        active: o.id === activeId,
        option: o,
        selected: selected.has(o.id),
        blocked: isBlocked(o),
        pinned: isPinned,
        isPinnable: !!onTogglePin,
        pinLabel: L.pin,
        unpinLabel: L.unpin,
        pinnedLabel: L.pinned,
        onSelect: () => select(o.id),
        onTogglePin: (source: HTMLButtonElement) => togglePin(o.id, source),
    });

    return (
        // Fixed-width root so the trigger doesn't grow/shrink as the selected
        // label changes; override the width via `className`.
        <div ref={rootRef} className={cn("relative w-64", className)}>
            {renderTrigger({ isOpen, setIsOpen, triggerRef, listboxId })}

            {isOpen && (
                <FloatingPanel
                    ref={panelRef}
                    anchorRef={rootRef}
                    align={align === "end" ? "end" : "start"}
                    maxHeightLimit="min(32rem, calc(100dvh - 7rem))"
                    data-yunui={dataYunui}
                    className="z-50 w-96 max-w-[calc(100vw-1rem)] yunui-pop-in flex flex-col bg-popover border border-border rounded-2xl shadow-lg shadow-black/5 text-popover-foreground overflow-hidden"
                >
                    {/* Consumer header (e.g. a browse-mode switch) — pinned to the top of the
                        panel, always visible even when the list below is empty. */}
                    {renderHeader && (
                        <div className="p-2.5 border-b border-border/50">{renderHeader()}</div>
                    )}

                    {/* Search + the capability filter funnel */}
                    <div className="p-2.5 border-b border-border/50 flex items-center gap-1.5">
                        <div className="relative flex-1 min-w-0">
                            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                            <input
                                ref={inputRef}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={onSearchKeyDown}
                                placeholder={L.search}
                                aria-label={L.search}
                                role="combobox"
                                aria-expanded={isOpen}
                                aria-controls={listboxId}
                                aria-activedescendant={activeId != null ? rowDomId(activeId) : undefined}
                                // 16px on mobile: iOS Safari zooms the whole page when a focused input
                                // is under 16px, and this one opens inside a dropdown, so the zoom
                                // lands mid-interaction.
                                className="w-full pl-9 pr-8 py-2 text-base md:text-sm bg-muted/50 border border-transparent rounded-xl outline-none focus:border-ring focus:bg-background transition-colors"
                            />
                            {search && (
                                <button type="button" onClick={() => setSearch("")} title={L.clearSearch} aria-label={L.clearSearch} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-0.5 min-w-6 min-h-6 inline-flex items-center justify-center rounded-md hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                    <X size={13} />
                                </button>
                            )}
                        </div>
                        {hasFilters && (
                            <FilterMenu filters={filters} active={activeFilters} onToggle={toggleFilter} onClear={() => setActiveFilters([])} labels={L} />
                        )}
                    </div>

                    {/* Provider filter */}
                    {groups.length > 1 && (
                        <div className="border-b border-border/50">
                            <HScrollRow>
                                <div className="flex gap-1 px-2.5 pt-2 pb-2.5 w-max">
                                    <button type="button" onClick={() => setActiveGroup(null)} aria-pressed={!activeGroup} className={cn("px-2.5 py-1.5 text-xs rounded-lg font-medium transition-colors whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring", !activeGroup ? "bg-foreground text-background" : "bg-muted text-(--text-secondary) hover:bg-muted/80")}>
                                        {L.all} ({options.length})
                                    </button>
                                    {groups.map((g) => (
                                        <button key={g} type="button" onClick={() => setActiveGroup((c) => (c === g ? null : g))} aria-pressed={activeGroup === g} className={cn("px-2.5 py-1.5 text-xs rounded-lg font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring", activeGroup === g ? "bg-foreground text-background" : "bg-muted text-(--text-secondary) hover:bg-muted/80")}>
                                            <span aria-hidden="true" className="inline-flex">{groupIcon[g]}</span>
                                            {groupLabel[g] ?? g}
                                        </button>
                                    ))}
                                </div>
                            </HScrollRow>
                        </div>
                    )}

                    {/* List */}
                    <div
                        ref={listRef}
                        onWheel={onWheel}
                        onMouseMove={clearActiveOnPointer}
                        // RowBlock corrects the offset itself; the browser doing it too would correct twice.
                        style={windowed ? { overflowAnchor: "none" } : undefined}
                        className="flex-1 min-h-0 max-h-96 overflow-y-auto overscroll-contain">
                        {/* The accessible listbox owns only option nodes. Pin buttons
                            remain outside that composite, although the visual rows share
                            one scroll container. This preserves the existing appearance. */}
                        <div id={listboxId} role="listbox" aria-multiselectable={multi || undefined} aria-label={L.placeholder} aria-owns={flatOptions.length ? mountedOptions.map((option) => rowDomId(option.id)).join(" ") : `${listboxId}-empty`} />
                        {pinnedList.length > 0 && (
                            <div role="presentation" className="px-1.5 py-1.5 border-b border-border/40">
                                <div aria-hidden="true" className="text-[10px] font-medium text-(--text-secondary) uppercase tracking-wide px-2 mb-1 flex items-center gap-1">
                                    <Pin size={9} /> {L.pinned}
                                </div>
                                {pinnedList.map((o) => (
                                    <PickerRow key={o.id} {...rowProps(o, true)} />
                                ))}
                            </div>
                        )}
                        <div role="presentation" className="px-1.5 py-1.5">
                            {Object.entries(grouped).map(([g, opts], groupIndex) => (
                                <div key={g} role="presentation" className="mb-3 last:mb-0">
                                    {/* Sticky group header styled as a rounded bar that echoes the
                                        model rows (rounded-xl, same gutter) — a deliberate on-brand
                                        label, not a square full-bleed band. SOLID muted fill (no
                                        backdrop-blur): a per-header blur layer stacked on the panel's
                                        blur was 5 backdrop-filters deep, which makes hover/scroll
                                        stutter (esp. Safari). The solid fill occludes rows on its own. */}
                                    <div aria-hidden="true" className="sticky top-0 z-10 pt-1 pb-1.5">
                                        <div className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2">
                                            {groupIcon[g]}
                                            <span className="text-xs font-semibold text-(--text-secondary)">{groupLabel[g] ?? g}</span>
                                            <span className="ml-auto shrink-0 min-w-5 text-center text-[10px] font-semibold tabular-nums text-(--text-secondary) bg-foreground/10 px-1.5 py-0.5 rounded-md">{opts.length}</span>
                                        </div>
                                    </div>
                                    {windowed
                                        ? toBlocks(opts).map((block, index) => (
                                            <RowBlock
                                                key={block[0].id}
                                                listRef={listRef}
                                                count={block.length}
                                                // The first block of all paints with the panel, before any observer answers.
                                                keep={(groupIndex === 0 && index === 0) || block.some((o) => o.id === activeId || o.id === firstSelected)}
                                                onShown={(shown) => setShownBlock(block[0].id, shown)}
                                            >
                                                {() => block.map((o) => <PickerRow key={o.id} {...rowProps(o, false)} />)}
                                            </RowBlock>
                                        ))
                                        : opts.map((o) => <PickerRow key={o.id} {...rowProps(o, false)} />)}
                                </div>
                            ))}
                        </div>
                        {filtered.length === 0 && (
                            <div id={`${listboxId}-empty`} role="option" aria-disabled="true" aria-selected="false" className="py-12 text-center text-muted-foreground">
                                <Sparkles size={28} className="mx-auto mb-3 opacity-40" />
                                <p className="text-sm">{L.noResults}</p>
                            </div>
                        )}
                    </div>

                    {renderFooter && filtered.length > 0 && (
                        <div className="border-t border-border/50 px-3 py-2 bg-muted/30 text-xs text-(--text-secondary)">
                            {renderFooter(filtered.length)}
                        </div>
                    )}
                    {footer && (
                        <div data-yunui="model-picker-footer" className="border-t border-border/50 px-3 py-2 bg-muted/30 text-xs text-(--text-secondary) flex items-center gap-2">
                            <span role="status" className="tabular-nums">{footer.status}</span>
                            {footer.note && <span className="text-muted-foreground">{footer.note}</span>}
                            <span className="ml-auto">{footer.actions}</span>
                        </div>
                    )}
                </FloatingPanel>
            )}
        </div>
    );
}

/** The funnel button beside the search: a small menu of the capability filters (a count shows how many are on). */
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
                        "relative inline-flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        active.length ? "text-foreground bg-foreground/10" : "text-muted-foreground",
                    )}
                >
                    <Filter size={15} aria-hidden="true" />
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
                                className="flex h-8 w-full items-center gap-2 rounded-lg px-2 text-left text-sm outline-none transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <span className="inline-flex size-4 shrink-0 items-center justify-center [&>*]:max-h-4 [&>*]:max-w-4">{f.node}</span>
                                <span className="min-w-0 flex-1 truncate">{f.title ?? f.key}</span>
                                {on && <Check size={14} aria-hidden="true" className="shrink-0 text-primary" />}
                            </button>
                        );
                    })}
                    {active.length > 0 && (
                        <button type="button" onClick={onClear} className="mt-1 flex h-8 w-full items-center gap-2 rounded-lg border-t border-border/60 px-2 text-left text-xs text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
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
    /** Keyboard-highlighted row (aria-activedescendant target). */
    active?: boolean;
    /** Multi: the selection cap is reached and this row is not selected. */
    blocked: boolean;
    domId?: string;
    /** Place in the whole list and its length, when only part of the list is in the document. */
    position?: number;
    total?: number;
    pinned: boolean;
    isPinnable: boolean;
    onSelect: () => void;
    onTogglePin: (source: HTMLButtonElement) => void;
    pinLabel: string;
    unpinLabel: string;
    pinnedLabel: string;
}

const PickerRow = memo(function PickerRow({
    option,
    selected,
    active,
    blocked,
    domId,
    position,
    total,
    pinned,
    isPinnable,
    onSelect,
    onTogglePin,
    pinLabel,
    unpinLabel,
    pinnedLabel,
}: PickerRowProps) {
    const dead = !!option.disabled || blocked;
    return (
        <div
            data-model-id={option.id}
            role="presentation"
            onClick={dead ? undefined : onSelect}
            className={cn(
                "relative flex items-center gap-3 px-3 py-2.5 rounded-xl group transition-colors",
                dead ? "cursor-default opacity-50" : "cursor-pointer",
                // A clear gray fill on both states (selected solid, hover lighter)
                // — the bar's opacity then tells selected from merely-hovered.
                selected ? "bg-muted" : !dead && "hover:bg-muted",
                // keyboard highlight (arrow-key navigation)
                active && "bg-muted ring-2 ring-ring/40",
            )}
        >
            <div
                id={domId}
                role="option"
                aria-selected={selected}
                aria-posinset={position}
                aria-setsize={total}
                aria-description={`${pinned ? `${pinnedLabel}, ` : ""}${option.groupLabel ?? option.group}`}
                aria-disabled={dead || undefined}
                className="flex flex-1 min-w-0 items-center gap-3 self-stretch"
            >
                {/* Left bar — YunUI's selection signature, mirroring the Sidebar nav
                    item: a faint full-height bar slides in on hover, and a solid bar
                    marks the selected row. */}
                <div
                    // 5px inset (Tailwind's 1.25 step isn't core; inline keeps it from
                    // being dropped by a consumer's JIT scan of dist).
                    style={{ left: "5px" }}
                    className={cn(
                        "absolute top-1/2 w-1 h-6 rounded-full bg-primary transition-[opacity,transform] duration-(--dur-fast) ease-(--ease-standard) -translate-y-1/2",
                        selected
                            ? "opacity-100 translate-x-0"
                            : "opacity-0 -translate-x-1.5 group-hover:opacity-50 group-hover:translate-x-0",
                    )}
                />
                {option.icon}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                        <span className="min-w-0 font-medium break-words">{option.label}</span>
                        {option.badges}
                    </div>
                    {option.detail}
                </div>
                {option.meta && <div className="flex items-center gap-1 shrink-0">{option.meta}</div>}
                {/* In the flow after the meta, pulled 8px toward it so a tight detail line keeps its width. */}
                {selected && <Check size={14} aria-hidden="true" data-yunui="model-picker-check" className="-ml-2 shrink-0 text-foreground" />}
            </div>
            {isPinnable && (
                <button
                    type="button"
                    data-pin-id={domId}
                    aria-pressed={pinned}
                    aria-describedby={domId}
                    onClick={(e) => { e.stopPropagation(); onTogglePin(e.currentTarget); }}
                    className={cn(
                        "p-1.5 rounded-md transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) shrink-0 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        pinned ? "text-foreground opacity-100 hover:bg-muted/50" : "text-(--text-secondary) hover:text-foreground hover:bg-muted/50",
                    )}
                    aria-label={pinned ? unpinLabel : pinLabel}
                >
                    <Pin size={14} className={pinned ? "fill-current" : ""} />
                </button>
            )}
        </div>
    );
});
