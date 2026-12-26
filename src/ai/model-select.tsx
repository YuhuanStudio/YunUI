"use client";

import { useMemo, type ReactNode } from "react";
import { mergeLabels } from "../lib/merge-labels";
import { cn } from "../lib/cn";
import { Picker, type PickerFilter, type PickerOption } from "../primitives/picker";

// =====================================================
// MODEL SELECT
// `Picker` with a model's field names. It has no layout of its own: badges, detail and meta are drawn by
// the picker's row, at its sizes.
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
    /** The quiet second line: one or two short facts (context, id). Its end is cut when the row is narrow. */
    detail?: ReactNode;
    /** Figures at the right of the name, never cut (a price as "$15 / $75"): say the unit once, in the footer. */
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
    /** Heading over the providers in the filter menu. */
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
    /** `md` 36px, `sm` 28px. */
    size?: "sm" | "md";
    /** `ghost` is bare text, for a toolbar or a composer. */
    variant?: "field" | "ghost";
    disabled?: boolean;
    /** Accessible name when no visible label is tied to the field. */
    "aria-label"?: string;
}

const DEFAULT_LABELS: Required<ModelSelectLabels> = {
    placeholder: "Select a model",
    search: "Search models…",
    clearSearch: "Clear",
    clearFilters: "Clear filters",
    all: "Providers",
    filters: "Filters",
    pinned: "Pinned",
    noResults: "No models found",
    pin: "Pin",
    unpin: "Unpin",
};

/** The model's own field names, as the picker's. */
export function toPickerOptions(options: ModelSelectOption[]): PickerOption[] {
    return options.map((o) => ({
        value: o.id,
        label: o.label,
        description: o.detail,
        icon: o.icon,
        marks: o.badges,
        meta: o.meta,
        group: o.group,
        groupLabel: o.groupLabel,
        groupIcon: o.groupIcon,
        searchText: o.searchText,
        disabled: o.disabled,
    }));
}

export function toPickerFilters(filters: ModelSelectFilter[] | undefined, options: ModelSelectOption[]): PickerFilter[] | undefined {
    if (!filters) return undefined;
    const byId = new Map(options.map((o) => [o.id, o] as const));
    return filters.map((f) => ({ key: f.key, title: f.title, node: f.node, match: (o) => f.match(byId.get(o.value)!) }));
}

/** Choose one model. The same control as `Picker`, taking a model's field names. */
export function ModelSelect({ options, value, onChange, className, labels, filters, renderFooter, renderHeader, filterResetKey, ...rest }: ModelSelectProps) {
    const L = mergeLabels(DEFAULT_LABELS, labels);
    const pickerOptions = useMemo(() => toPickerOptions(options), [options]);
    const pickerFilters = useMemo(() => toPickerFilters(filters, options), [filters, options]);
    return (
        <Picker
            {...rest}
            options={pickerOptions}
            value={value}
            onChange={onChange}
            searchable
            filters={pickerFilters}
            header={renderHeader?.()}
            footer={renderFooter}
            resetKey={filterResetKey}
            labels={{ ...L, groups: L.all }}
            className={cn("w-64", className)}
            dataYunui="model-select-panel"
        />
    );
}

export default ModelSelect;
