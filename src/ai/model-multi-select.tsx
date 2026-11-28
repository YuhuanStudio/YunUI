"use client";

import { useState, useMemo, useRef, useEffect, useId, memo, type ReactNode } from "react";
import { Search, Pin, ChevronDown, X, Sparkles, Check } from "lucide-react";
import { cn } from "../lib/cn";
import { mergeLabels } from "../lib/merge-labels";
import { useAnchoredPosition } from "../lib/use-anchored-position";
import { useDismissOnOutside } from "../lib/hooks";
import { HScrollRow } from "./h-scroll-row";
import type { ModelSelectOption, ModelSelectFilter } from "./model-select";

// =====================================================
// MODEL MULTI SELECT
// The multi-value sibling of ModelSelect: same option shape, search, grouping,
// capability filters and pinning, but the selection is a list shown as removable
// chips in the trigger, and the panel stays open while toggling.
// =====================================================

export interface ModelMultiSelectLabels {
    placeholder?: string;
    search?: string;
    clearSearch?: string;
    clearFilters?: string;
    all?: string;
    pinned?: string;
    noResults?: string;
    pin?: string;
    unpin?: string;
    /** Footer count, e.g. `(n) => \`${n} selected\``. */
    selectedCount?: (count: number) => string;
    /** Group-level "select all" button text (also names the button with the group). */
    selectAll?: string;
    /** Footer button that clears the whole selection. */
    clear?: string;
    /** Footer note shown when `max` is reached. */
    maxReached?: string;
    /** Accessible name of a chip's remove button. */
    removeChip?: (label: string) => string;
    /** Text of the collapsed-chips counter, e.g. `(n) => \`+${n}\``. */
    moreCount?: (count: number) => string;
}

export interface ModelMultiSelectProps {
    options: ModelSelectOption[];
    /** Selected option ids, in selection order. */
    value: string[];
    onChange: (ids: string[]) => void;
    className?: string;
    labels?: ModelMultiSelectLabels;
    /** Controlled pinned ids. Pass with `onTogglePin` to show the pin column. */
    pinned?: string[];
    onTogglePin?: (id: string) => void;
    /** Capability filter chips. */
    filters?: ModelSelectFilter[];
    /** Maximum number of selected models; further rows are disabled once reached and the
     *  group-level "select all" is hidden. */
    max?: number;
    /** Chips shown in the trigger before the rest collapse into "+N". Defaults to 3. */
    maxChips?: number;
    /** Optional footer content above the count bar; receives the current (filtered) result count. */
    renderFooter?: (count: number) => ReactNode;
    /** Rendered at the very top of the open panel, always visible. */
    renderHeader?: () => ReactNode;
    /** Which edge of the trigger the open panel aligns to. `"end"` right-aligns it (a picker near the right edge of a
     *  clipped side panel). Defaults to `"start"`. */
    align?: "start" | "end";
    /** Provider tabs: `"scroll"` (default) keeps one scrolling row, `"wrap"` lets them wrap onto lines (no scrollbar, nothing cut off). */
    providerLayout?: "scroll" | "wrap";
    disabled?: boolean;
}

const DEFAULT_LABELS: Required<ModelMultiSelectLabels> = {
    placeholder: "Select models",
    search: "Search models…",
    clearSearch: "Clear",
    clearFilters: "Clear filters",
    all: "All",
    pinned: "Pinned",
    noResults: "No models found",
    pin: "Pin",
    unpin: "Unpin",
    selectedCount: (n) => `${n} selected`,
    selectAll: "Select all",
    clear: "Clear",
    maxReached: "Maximum reached",
    removeChip: (label) => `Remove ${label}`,
    moreCount: (n) => `+${n}`,
};

/** A generic, searchable multi-model picker: chips in the trigger, grouped rows with
 *  checkboxes, capability/provider filters, pinning and an optional selection cap. */
export function ModelMultiSelect({
    options,
    value,
    onChange,
    className,
    labels,
    pinned,
    onTogglePin,
    filters,
    max,
    maxChips = 3,
    renderFooter,
    renderHeader,
    align = "start",
    providerLayout = "scroll",
    disabled,
}: ModelMultiSelectProps) {
    const L = mergeLabels(DEFAULT_LABELS, labels);
    const [isOpen, setIsOpen] = useState(false);
    const instanceId = useId();
    const listboxId = `yunui-mms-${instanceId}-listbox`;
    const [search, setSearch] = useState("");
    const [activeGroup, setActiveGroup] = useState<string | null>(null);
    const [activeFilters, setActiveFilters] = useState<string[]>([]);
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);

    const open = isOpen && !disabled;
    const closeAndRestoreFocus = () => {
        setIsOpen(false);
        requestAnimationFrame(() => triggerRef.current?.focus());
    };

    useEffect(() => {
        if (!open) return;
        const onEscape = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            event.preventDefault();
            event.stopPropagation();
            closeAndRestoreFocus();
        };
        document.addEventListener("keydown", onEscape, true);
        return () => document.removeEventListener("keydown", onEscape, true);
    }, [open]);
    useDismissOnOutside(open, () => setIsOpen(false), rootRef, { escape: false });
    const { shift, maxHeight, placement } = useAnchoredPosition(open, panelRef);

    useEffect(() => {
        if (!open) return;
        const t = setTimeout(() => inputRef.current?.focus(), 50);
        return () => clearTimeout(t);
    }, [open]);

    const pinnedSet = useMemo(() => new Set(pinned ?? []), [pinned]);
    const valueSet = useMemo(() => new Set(value), [value]);
    const atMax = max != null && value.length >= max;

    const byId = useMemo(() => {
        const m = new Map<string, ModelSelectOption>();
        for (const o of options) m.set(o.id, o);
        return m;
    }, [options]);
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
    const flatOptions = useMemo(() => {
        const out: ModelSelectOption[] = [...pinnedList];
        for (const opts of Object.values(grouped)) out.push(...opts);
        return out;
    }, [pinnedList, grouped]);
    const navigable = useMemo(() => flatOptions.filter((o) => !o.disabled), [flatOptions]);

    const rowDomId = (id: string) => `yunui-mms-${instanceId}-opt-${Array.from(id, (c) => c.codePointAt(0)!.toString(16)).join("-")}`;

    const toggle = (id: string) => {
        const option = byId.get(id);
        if (!option || option.disabled) return;
        if (valueSet.has(id)) onChange(value.filter((v) => v !== id));
        else if (!atMax) onChange([...value, id]);
    };
    const remove = (id: string) => onChange(value.filter((v) => v !== id));
    const toggleGroup = (opts: ModelSelectOption[]) => {
        const ids = opts.filter((o) => !o.disabled).map((o) => o.id);
        if (!ids.length) return;
        if (ids.every((id) => valueSet.has(id))) onChange(value.filter((v) => !ids.includes(v)));
        else onChange([...value, ...ids.filter((id) => !valueSet.has(id))]);
    };

    // -1 = no keyboard highlight yet (same convention as ModelSelect).
    const [activeIndex, setActiveIndex] = useState(-1);
    useEffect(() => { setActiveIndex(-1); }, [open, search, activeGroup, activeFilters]);
    const clearActiveOnPointer = () => setActiveIndex((i) => (i === -1 ? i : -1));
    const activeId = navigable[activeIndex]?.id;
    useEffect(() => {
        if (!open || !activeId || !listRef.current) return;
        listRef.current.querySelector<HTMLElement>(`[data-model-id="${CSS.escape(activeId)}"]`)?.scrollIntoView({ block: "nearest" });
    }, [activeId, open]);

    const onSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIndex((i) => Math.min(i + 1, navigable.length - 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIndex((i) => (i < 0 ? navigable.length - 1 : Math.max(i - 1, 0)));
        } else if (e.key === "Enter") {
            e.preventDefault();
            // A highlighted row toggles; with no highlight Enter takes the top result only when searching.
            const o = navigable[activeIndex] ?? (search.trim() ? navigable[0] : undefined);
            if (o) toggle(o.id);
        } else if (e.key === " " && activeIndex >= 0 && search === "") {
            // Space toggles the highlighted row; once text is typed it stays a space character.
            e.preventDefault();
            const o = navigable[activeIndex];
            if (o) toggle(o.id);
        } else if (e.key === "Backspace" && search === "" && value.length > 0) {
            e.preventDefault();
            onChange(value.slice(0, -1));
        } else if (e.key === "Escape") {
            e.preventDefault();
            closeAndRestoreFocus();
        }
    };

    const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
        const el = e.currentTarget;
        const atTop = el.scrollTop <= 1;
        const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
        if ((atTop && e.deltaY < 0) || (atBottom && e.deltaY > 0)) e.preventDefault();
    };
    const panelMaxHeight = maxHeight == null
        ? "min(32rem, calc(100dvh - 7rem))"
        : `min(${maxHeight}px, 32rem, calc(100dvh - 7rem))`;

    const shown = value.slice(0, Math.max(0, maxChips));
    const hidden = value.slice(shown.length);
    const rowProps = (o: ModelSelectOption, isPinned: boolean) => ({
        domId: rowDomId(o.id),
        active: o.id === activeId,
        option: o,
        selected: valueSet.has(o.id),
        blocked: atMax && !valueSet.has(o.id),
        pinned: isPinned,
        isPinnable: !!onTogglePin,
        pinLabel: L.pin,
        unpinLabel: L.unpin,
        pinnedLabel: L.pinned,
        onSelect: () => toggle(o.id),
        onTogglePin: () => onTogglePin?.(o.id),
    });

    return (
        <div ref={rootRef} className={cn("relative w-64", className)}>
            <div
                data-yunui="model-multi-select-trigger"
                onClick={() => !disabled && setIsOpen((o) => !o)}
                className={cn(
                    "flex items-center gap-1.5 pl-2 pr-3 py-1.5 min-h-10 bg-card border rounded-xl w-full shadow-sm transition-[color,background-color,border-color,box-shadow,opacity] duration-(--dur-fast) ease-(--ease-standard) focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background",
                    open ? "border-ring/60 ring-2 ring-ring/25" : "border-border hover:border-ring",
                    disabled && "opacity-60 pointer-events-none",
                )}
            >
                <div className="flex flex-1 min-w-0 flex-wrap items-center gap-1">
                    {shown.map((id) => {
                        const o = byId.get(id);
                        const label = o?.label ?? id;
                        return (
                            <span key={id} data-yunui="model-multi-select-chip" className="inline-flex max-w-full items-center gap-1 rounded-lg bg-muted pl-1.5 pr-0.5 py-0.5 text-xs font-medium">
                                {o?.icon && <span className="inline-flex shrink-0 [&>*]:max-w-5 [&>*]:max-h-5">{o.icon}</span>}
                                <span className="truncate max-w-36">{label}</span>
                                <button
                                    type="button"
                                    disabled={disabled}
                                    onClick={(e) => { e.stopPropagation(); remove(id); }}
                                    aria-label={L.removeChip(label)}
                                    className="inline-flex size-5 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <X size={12} aria-hidden="true" />
                                </button>
                            </span>
                        );
                    })}
                    {hidden.length > 0 && (
                        <span
                            data-yunui="model-multi-select-more"
                            title={hidden.map((id) => byId.get(id)?.label ?? id).join(", ")}
                            className="inline-flex items-center rounded-lg bg-muted px-1.5 py-0.5 text-xs font-medium tabular-nums text-(--text-secondary)"
                        >
                            {L.moreCount(hidden.length)}
                        </span>
                    )}
                    {value.length === 0 && <span className="px-1 text-sm text-muted-foreground">{L.placeholder}</span>}
                </div>
                <button
                    ref={triggerRef}
                    type="button"
                    disabled={disabled}
                    onClick={(e) => { e.stopPropagation(); setIsOpen((o) => !o); }}
                    aria-expanded={open}
                    aria-haspopup="listbox"
                    aria-controls={open ? listboxId : undefined}
                    aria-label={value.length > 0 ? `${L.placeholder} (${L.selectedCount(value.length)})` : L.placeholder}
                    className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <ChevronDown size={14} className={cn("transition-transform", open && "rotate-180")} aria-hidden="true" />
                </button>
            </div>

            {open && (
                <div
                    ref={panelRef}
                    data-yunui="model-multi-select-panel"
                    style={{ maxWidth: "calc(100vw - 1rem)", marginLeft: shift, maxHeight: panelMaxHeight }}
                    className={`absolute z-50 ${align === "end" ? "right-0" : "left-0"} ${placement === "top" ? "bottom-full mb-2 origin-bottom" : "top-full mt-2 origin-top"} w-96 max-w-[calc(100vw-1rem)] yunui-pop-in flex flex-col bg-popover border border-border rounded-2xl shadow-lg shadow-black/5 text-popover-foreground overflow-hidden`}
                >
                    {renderHeader && <div className="p-2.5 border-b border-border/50">{renderHeader()}</div>}

                    <div className="p-2.5 border-b border-border/50">
                        <div className="relative">
                            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                            <input
                                ref={inputRef}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={onSearchKeyDown}
                                placeholder={L.search}
                                aria-label={L.search}
                                role="combobox"
                                aria-expanded={open}
                                aria-controls={listboxId}
                                aria-activedescendant={activeId != null ? rowDomId(activeId) : undefined}
                                className="w-full pl-9 pr-8 py-2 text-base md:text-sm bg-muted/50 border border-transparent rounded-xl outline-none focus:border-ring focus:bg-background transition-colors"
                            />
                            {search && (
                                <button type="button" onClick={() => setSearch("")} title={L.clearSearch} aria-label={L.clearSearch} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-0.5 min-w-6 min-h-6 inline-flex items-center justify-center rounded-md hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                    <X size={13} />
                                </button>
                            )}
                        </div>
                        {filters && filters.length > 0 && (
                            <HScrollRow className="mt-2">
                                <div className="flex items-center gap-1 px-2.5 pb-2 w-max">
                                    {filters.map((f) => {
                                        const on = activeFilters.includes(f.key);
                                        return (
                                            <button key={f.key} type="button" title={f.title} aria-label={f.title} aria-pressed={on} onClick={() => setActiveFilters((p) => (p.includes(f.key) ? p.filter((k) => k !== f.key) : [...p, f.key]))} className={cn("shrink-0 p-1 rounded-md transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring", on ? "bg-foreground/10" : "hover:bg-muted")}>
                                                {f.node}
                                            </button>
                                        );
                                    })}
                                    {activeFilters.length > 0 && (
                                        <button type="button" onClick={() => setActiveFilters([])} title={L.clearFilters} aria-label={L.clearFilters} className="shrink-0 p-1 min-w-6 min-h-6 inline-flex items-center justify-center rounded-md text-muted-foreground hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                            <X size={14} />
                                        </button>
                                    )}
                                </div>
                            </HScrollRow>
                        )}
                    </div>

                    {groups.length > 1 && (
                        <div className="border-b border-border/50">
                            {providerLayout === "wrap" ? (
                                    <div className="flex flex-wrap gap-1 px-2.5 pt-2 pb-2.5">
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
                                ) : (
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
                                )}
                        </div>
                    )}

                    <div ref={listRef} onWheel={onWheel} onMouseMove={clearActiveOnPointer} className="flex-1 min-h-0 max-h-96 overflow-y-auto overscroll-contain">
                        <div id={listboxId} role="listbox" aria-multiselectable="true" aria-label={L.placeholder} aria-owns={flatOptions.length ? flatOptions.map((o) => rowDomId(o.id)).join(" ") : `${listboxId}-empty`} />
                        {pinnedList.length > 0 && (
                            <div role="presentation" className="px-1.5 py-1.5 border-b border-border/40">
                                <div aria-hidden="true" className="text-[10px] font-medium text-(--text-secondary) uppercase tracking-wide px-2 mb-1 flex items-center gap-1">
                                    <Pin size={9} /> {L.pinned}
                                </div>
                                {pinnedList.map((o) => <MultiRow key={o.id} {...rowProps(o, true)} />)}
                            </div>
                        )}
                        <div role="presentation" className="px-1.5 py-1.5">
                            {Object.entries(grouped).map(([g, opts]) => {
                                const selectable = opts.filter((o) => !o.disabled);
                                const allOn = selectable.length > 0 && selectable.every((o) => valueSet.has(o.id));
                                return (
                                    <div key={g} role="presentation" className="mb-3 last:mb-0">
                                        <div role="presentation" className="sticky top-0 z-10 pt-1 pb-1.5">
                                            <div className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2">
                                                <span aria-hidden="true" className="inline-flex">{groupIcon[g]}</span>
                                                <span aria-hidden="true" className="text-xs font-semibold text-(--text-secondary)">{groupLabel[g] ?? g}</span>
                                                <span aria-hidden="true" className="ml-auto shrink-0 min-w-5 text-center text-[10px] font-semibold tabular-nums text-(--text-secondary) bg-foreground/10 px-1.5 py-0.5 rounded-md">{opts.length}</span>
                                                {max == null && selectable.length > 0 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleGroup(opts)}
                                                        aria-pressed={allOn}
                                                        aria-label={`${L.selectAll}: ${groupLabel[g] ?? g}`}
                                                        className="shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-(--text-secondary) hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                    >
                                                        {L.selectAll}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        {opts.map((o) => <MultiRow key={o.id} {...rowProps(o, false)} />)}
                                    </div>
                                );
                            })}
                        </div>
                        {filtered.length === 0 && (
                            <div id={`${listboxId}-empty`} role="option" aria-disabled="true" aria-selected="false" className="py-12 text-center text-muted-foreground">
                                <Sparkles size={28} className="mx-auto mb-3 opacity-40" />
                                <p className="text-sm">{L.noResults}</p>
                            </div>
                        )}
                    </div>

                    {renderFooter && filtered.length > 0 && (
                        <div className="border-t border-border/50 px-3 py-2 bg-muted/30 text-xs text-(--text-secondary)">{renderFooter(filtered.length)}</div>
                    )}
                    <div data-yunui="model-multi-select-footer" className="flex items-center gap-2 border-t border-border/50 px-3 py-2 bg-muted/30 text-xs text-(--text-secondary)">
                        <span role="status" aria-live="polite" className="tabular-nums">{L.selectedCount(value.length)}</span>
                        {atMax && <span className="text-(--text-secondary)">{L.maxReached}</span>}
                        {value.length > 0 && (
                            <button type="button" onClick={() => onChange([])} className="ml-auto rounded-md px-1.5 py-0.5 font-medium hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                {L.clear}
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

const MultiRow = memo(function MultiRow({
    option,
    selected,
    blocked,
    active,
    domId,
    pinned,
    isPinnable,
    onSelect,
    onTogglePin,
    pinLabel,
    unpinLabel,
    pinnedLabel,
}: {
    option: ModelSelectOption;
    selected: boolean;
    /** Not selected and the selection cap is reached. */
    blocked: boolean;
    active?: boolean;
    domId: string;
    pinned: boolean;
    isPinnable: boolean;
    onSelect: () => void;
    onTogglePin: () => void;
    pinLabel: string;
    unpinLabel: string;
    pinnedLabel: string;
}) {
    const inert = option.disabled || blocked;
    return (
        <div
            data-model-id={option.id}
            role="presentation"
            onClick={inert ? undefined : onSelect}
            className={cn(
                "relative flex items-center gap-3 px-3 py-2.5 rounded-xl group transition-colors",
                inert ? "cursor-not-allowed opacity-50" : "cursor-pointer",
                selected ? "bg-muted" : !inert && "hover:bg-muted",
                active && "bg-muted ring-2 ring-ring/40",
            )}
        >
            <div
                id={domId}
                role="option"
                aria-selected={selected}
                aria-description={`${pinned ? `${pinnedLabel}, ` : ""}${option.groupLabel ?? option.group}`}
                aria-disabled={inert || undefined}
                className="flex flex-1 min-w-0 items-center gap-3 self-stretch"
            >
                <span
                    aria-hidden="true"
                    data-checked={selected ? "" : undefined}
                    className={cn(
                        "inline-flex size-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors",
                        selected ? "bg-primary border-primary text-primary-foreground" : "border-border bg-background",
                    )}
                >
                    {selected && <Check size={11} strokeWidth={3} />}
                </span>
                {option.icon}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                        <span className="font-medium truncate">{option.label}</span>
                        {option.badges}
                    </div>
                    {option.detail}
                </div>
                {option.meta && <div className="flex items-center gap-1 shrink-0">{option.meta}</div>}
            </div>
            {isPinnable && (
                <button
                    type="button"
                    aria-pressed={pinned}
                    aria-describedby={domId}
                    onClick={(e) => { e.stopPropagation(); onTogglePin(); }}
                    className={cn(
                        "p-1.5 rounded-md transition-[color,background-color,opacity] duration-(--dur-fast) ease-(--ease-standard) shrink-0 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100 outline-none focus-visible:ring-2 focus-visible:ring-ring",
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

export default ModelMultiSelect;
