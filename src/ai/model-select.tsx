"use client";

import { useId, useMemo, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../lib/cn";
import { mergeLabels } from "../lib/merge-labels";
import { PickerShell, type PickerLabels } from "./model-picker";

// =====================================================
// MODEL SELECT (generic, domain-agnostic)
// The searchable / grouped / filterable / pinnable model-picker MACHINERY,
// extracted so apps don't each re-implement it. The consumer maps its domain
// model to `ModelSelectOption` (supplying the per-row JSX as `icon`/`badges`/
// `detail`/`meta`), and owns pinning + capability filters via props. No i18n,
// no pricing, no app types live here.
// =====================================================

export interface ModelSelectOption {
    /** Stable id used as the value. */
    id: string;
    /** Display name (trigger label + primary search corpus). */
    label: string;
    /** Group key — models are grouped and provider-filtered by this. */
    group: string;
    /** Human label for the group (defaults to `group`). */
    groupLabel?: string;
    /** Extra text folded into search (ids, aliases, owner). */
    searchText?: string;
    /** Leading model icon (trigger + row). */
    icon?: ReactNode;
    /** Group/provider icon (filter chip + group header). */
    groupIcon?: ReactNode;
    /** Inline capability glyphs shown after the name. */
    badges?: ReactNode;
    /** Secondary line under the name (ids/aliases/pricing). */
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
    all?: string;
    /** Accessible name of the funnel button that holds the capability filters. */
    filters?: string;
    pinned?: string;
    noResults?: string;
    pin?: string;
    unpin?: string;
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
    /** Capability filters, listed in the funnel menu beside the search. */
    filters?: ModelSelectFilter[];
    /** Optional footer bar; receives the current (filtered) result count. */
    renderFooter?: (count: number) => ReactNode;
    /** Rendered at the very TOP of the open panel, above the search box — and always visible, even
     *  when the list is empty (unlike renderFooter, which hides on an empty result set). Use it for
     *  a domain toolbar that must stay reachable, e.g. a browse-mode switch above the picker. */
    renderHeader?: () => ReactNode;
    /** Bump this to imperatively clear the internal search + provider/capability filters WITHOUT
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
};

/** A generic, searchable model picker: provider grouping + provider/capability
 *  filters + a pinned section + a styled dropdown. Domain-agnostic. */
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
    const idPrefix = `yunui-ms-${useId()}`;
    const selected = options.find((o) => o.id === value);
    const selectedSet = useMemo(() => new Set(value ? [value] : []), [value]);
    const pickerLabels: PickerLabels = L;

    return (
        <PickerShell
            options={options}
            selected={selectedSet}
            multi={false}
            onPick={onChange}
            className={className}
            labels={pickerLabels}
            pinned={pinned}
            onTogglePin={onTogglePin}
            filters={filters}
            renderHeader={renderHeader}
            renderFooter={renderFooter}
            filterResetKey={filterResetKey}
            align={align}
            idPrefix={idPrefix}
            dataYunui="model-select-panel"
            renderTrigger={({ isOpen, setIsOpen, triggerRef, listboxId }) => (
                <button
                    ref={triggerRef}
                    type="button"
                    onClick={() => setIsOpen((o) => !o)}
                    aria-expanded={isOpen}
                    aria-haspopup="listbox"
                    aria-controls={isOpen ? listboxId : undefined}
                    className={cn(
                        "flex items-center gap-2 px-3 py-2 bg-card border border-border rounded-xl text-left group transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) w-full shadow-sm hover:shadow-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        isOpen ? "border-ring/60 ring-2 ring-ring/25" : "border-border hover:border-ring",
                    )}
                >
                    {selected ? (
                        <>
                            {selected.icon}
                            <span className="flex-1 truncate text-sm font-medium">{selected.label}</span>
                        </>
                    ) : (
                        <span className="flex-1 text-sm text-muted-foreground">{L.placeholder}</span>
                    )}
                    <ChevronDown size={14} className={cn("text-muted-foreground transition-transform shrink-0", isOpen && "rotate-180")} />
                </button>
            )}
        />
    );
}

export default ModelSelect;
