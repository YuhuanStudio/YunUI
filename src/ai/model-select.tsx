"use client";

import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { ChevronDown } from "lucide-react";
import { cn } from "../lib/cn";
import { mergeLabels } from "../lib/merge-labels";
import { PickerContent, PickerPanel, WIDE_TRIGGER_PX, useElementWidth, type PickerLabels } from "./model-picker";

// =====================================================
// MODEL SELECT (generic, domain-agnostic)
// The searchable / grouped / filterable / pinnable model-picker MACHINERY,
// extracted so apps don't each re-implement it. A search-first popover (portaled,
// collision-aware) with one flat list grouped by `group`. The consumer maps its domain
// model to `ModelSelectOption` (supplying the per-row JSX as `icon`/`badges`/
// `detail`/`meta`), and owns pinning + capability filters via props. No i18n,
// no pricing, no app types live here.
// =====================================================

export interface ModelSelectOption {
    /** Stable id used as the value. */
    id: string;
    /** Display name (trigger label + primary search corpus). */
    label: string;
    /** Group key — models are grouped under sticky headers by this. */
    group: string;
    /** Human label for the group (defaults to `group`). */
    groupLabel?: string;
    /** Extra text folded into search (ids, aliases, owner). */
    searchText?: string;
    /** Leading model icon (trigger + row). */
    icon?: ReactNode;
    /** Group/provider icon (group header). */
    groupIcon?: ReactNode;
    /** Inline capability glyphs shown (subdued) after the name. */
    badges?: ReactNode;
    /** Muted mono text (machine id / aliases): right-aligned on wide panels, under the name on narrow ones. */
    detail?: ReactNode;
    /** Right-aligned meta chip(s) (context length / max tokens). */
    meta?: ReactNode;
    disabled?: boolean;
}

/** A capability filter chip; `match` decides whether an option passes it. */
export interface ModelSelectFilter {
    key: string;
    /** Chip content (e.g. a capability badge). */
    node: ReactNode;
    title?: string;
    /** Whether an option satisfies this filter (all active filters must pass). */
    match: (option: ModelSelectOption) => boolean;
}

export interface ModelSelectLabels {
    placeholder?: string;
    search?: string;
    clearSearch?: string;
    clearFilters?: string;
    /** Unused since the provider tab strip was removed; still accepted so hosts need not change. */
    all?: string;
    /** Accessible name of the funnel button that holds the filters when there are more than three. */
    filters?: string;
    pinned?: string;
    noResults?: string;
    pin?: string;
    unpin?: string;
    /** Screen-reader result count, e.g. `(n) => \`${n} models\``. */
    resultCount?: (count: number) => string;
}

export interface ModelSelectProps {
    options: ModelSelectOption[];
    /** Selected option id. */
    value: string;
    onChange: (id: string) => void;
    className?: string;
    labels?: ModelSelectLabels;
    /** Controlled pinned ids. Pass with `onTogglePin` to show the pin column. */
    pinned?: string[];
    onTogglePin?: (id: string) => void;
    /** Capability filters: up to three show as a compact chip row under the search, more collapse into a funnel menu. */
    filters?: ModelSelectFilter[];
    /** Optional footer bar; receives the current (filtered) result count. */
    renderFooter?: (count: number) => ReactNode;
    /** Rendered at the very TOP of the open panel, above the search box — and always visible, even
     *  when the list is empty (unlike renderFooter, which hides on an empty result set). Use it for
     *  a domain toolbar that must stay reachable, e.g. a browse-mode switch above the picker. */
    renderHeader?: () => ReactNode;
    /** Bump this to imperatively clear the internal search + capability filters WITHOUT
     *  remounting the panel (so it stays open and doesn't lose scroll/focus). Use it when the option
     *  set is swapped out from under the filters — e.g. toggling a browse mode — where a carried-over
     *  filter would otherwise empty the new list. */
    filterResetKey?: string | number;
    /** Which edge of the trigger the open panel aligns to. `"end"` right-aligns it (a picker near the right edge of a
     *  clipped side panel). Defaults to `"start"`. */
    align?: "start" | "end";
}

const DEFAULT_LABELS: Required<ModelSelectLabels> = {
    placeholder: "Select a model",
    search: "Search models…",
    clearSearch: "Clear",
    clearFilters: "Clear filters",
    all: "All",
    filters: "Filters",
    pinned: "Pinned",
    noResults: "No models found",
    pin: "Pin",
    unpin: "Unpin",
    resultCount: (n) => `${n} results`,
};

/** A generic, searchable model picker: a search-first popover with one grouped list,
 *  compact capability filters and a pinned section. Domain-agnostic. */
export function ModelSelect({
    options,
    value,
    onChange,
    className,
    labels,
    pinned,
    onTogglePin,
    filters,
    renderFooter,
    renderHeader,
    filterResetKey,
    align = "start",
}: ModelSelectProps) {
    const L: Required<ModelSelectLabels> = mergeLabels(DEFAULT_LABELS, labels);
    const [open, setOpen] = useState(false);
    const idPrefix = `yunui-ms-${useId()}`;
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const triggerWidth = useElementWidth(rootRef);
    const selected = options.find((o) => o.id === value);
    const selectedSet = useMemo(() => new Set(value ? [value] : []), [value]);
    const pickerLabels: PickerLabels = L;

    const pick = (id: string) => {
        const option = options.find((o) => o.id === id);
        if (!option || option.disabled) return;
        onChange(id);
        setOpen(false);
    };
    const showId = selected?.detail != null && selected.detail !== false && triggerWidth >= WIDE_TRIGGER_PX;

    return (
        // Fixed-width root so the trigger doesn't grow/shrink as the selected
        // label changes; override the width via `className`.
        <div ref={rootRef} className={cn("relative w-64", className)}>
            <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
                <PopoverPrimitive.Trigger asChild>
                    <button
                        ref={triggerRef}
                        type="button"
                        aria-haspopup="listbox"
                        className={cn(
                            "flex h-9 w-full items-center gap-2 rounded-lg border bg-card px-2.5 text-left text-sm outline-none transition-[color,background-color,border-color,box-shadow] duration-(--dur-fast) ease-(--ease-standard) focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                            open ? "border-ring/60 ring-2 ring-ring/25" : "border-border hover:border-ring",
                        )}
                    >
                        {selected ? (
                            <>
                                {selected.icon != null && selected.icon !== false && (
                                    <span className="inline-flex size-5 shrink-0 items-center justify-center [&>*]:max-h-full [&>*]:max-w-full">{selected.icon}</span>
                                )}
                                <span className="min-w-0 truncate font-medium">{selected.label}</span>
                                {showId && <span className="min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground">{selected.detail}</span>}
                                {!showId && <span className="flex-1" />}
                            </>
                        ) : (
                            <span className="min-w-0 flex-1 truncate text-muted-foreground">{L.placeholder}</span>
                        )}
                        <ChevronDown size={14} aria-hidden="true" className={cn("shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
                    </button>
                </PopoverPrimitive.Trigger>
                <PickerContent align={align} rootRef={rootRef} ariaLabel={L.placeholder} dataYunui="model-select-panel">
                    <PickerPanel
                        options={options}
                        selected={selectedSet}
                        multi={false}
                        onPick={pick}
                        pinned={pinned}
                        onTogglePin={onTogglePin}
                        filters={filters}
                        labels={pickerLabels}
                        renderHeader={renderHeader}
                        renderFooter={renderFooter}
                        resetKey={filterResetKey}
                        onEscape={() => setOpen(false)}
                        idPrefix={idPrefix}
                        dataYunui="model-select-body"
                    />
                </PickerContent>
            </PopoverPrimitive.Root>
        </div>
    );
}

export default ModelSelect;
