"use client";

import { useMemo, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { mergeLabels } from "../lib/merge-labels";
import { Picker, type PickerChange } from "../primitives/picker";
import { toPickerFilters, toPickerOptions, type ModelSelectFilter, type ModelSelectOption } from "./model-select";

// =====================================================
// MODEL MULTI SELECT
// `Picker` with `multiple` and a model's field names.
// =====================================================

export interface ModelMultiSelectLabels {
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
    /** Footer count, e.g. `(n) => \`${n} selected\``. */
    selectedCount?: (count: number) => string;
    /** Footer button that clears the whole selection. */
    clear?: string;
    /** Footer note shown when `max` is reached. */
    maxReached?: string;
    /** `allowRepeat`: the button on a chosen row that adds that model once more. @defaultValue "Add another" */
    addAnother?: string;
    /** Accessible name of a chip's remove button. */
    removeChip?: (label: string) => string;
    /** Text of the collapsed-chips counter, e.g. `(n) => \`+${n}\``. */
    moreCount?: (count: number) => string;
    /** Accessible name of the trigger's clear-all button. */
    clearAll?: string;
}

/** What one `onChange` did: see `PickerChange`. */
export type ModelMultiSelectChange = PickerChange;

export interface ModelMultiSelectProps {
    options: ModelSelectOption[];
    /** Selected option ids, in selection order. */
    value: string[];
    /**
     * The next ids, and what was done: `add`, `remove` or `remove-all` with the model's `id` and its `index` in the
     * list, or `clear`. With `allowRepeat`, `index` says which of two equal models left.
     */
    onChange: (ids: string[], change: ModelMultiSelectChange) => void;
    className?: string;
    labels?: ModelMultiSelectLabels;
    /** Controlled pinned ids. Pass with `onTogglePin` to show the pin column. */
    pinned?: string[];
    onTogglePin?: (id: string) => void;
    /** Capability filters, listed in the funnel menu beside the search. */
    filters?: ModelSelectFilter[];
    /** Maximum number of selected models; further rows are disabled once reached. */
    max?: number;
    /**
     * A model may be chosen more than once, to compare it with itself at other settings: a chosen row gets an "add
     * another" button, each chip removes one, and pressing the row removes them all. @defaultValue false
     */
    allowRepeat?: boolean;
    /** Chips shown in the trigger before the rest collapse into "+N". Defaults to 3. */
    maxChips?: number;
    /** Optional footer content above the count bar; receives the current (filtered) result count. */
    renderFooter?: (count: number) => ReactNode;
    /** Rendered at the very top of the open panel, always visible. */
    renderHeader?: () => ReactNode;
    /** Which edge of the trigger the open panel aligns to. `"end"` right-aligns it (a picker near the right edge of a
     *  clipped side panel). Defaults to `"start"`. */
    align?: "start" | "end";
    disabled?: boolean;
    /** `md` 36px, `sm` 28px. */
    size?: "sm" | "md";
    /** Accessible name when no visible label is tied to the field. */
    "aria-label"?: string;
}

const DEFAULT_LABELS: Required<ModelMultiSelectLabels> = {
    placeholder: "Select models",
    search: "Search models…",
    clearSearch: "Clear",
    clearFilters: "Clear filters",
    all: "Providers",
    filters: "Filters",
    pinned: "Pinned",
    noResults: "No models found",
    pin: "Pin",
    unpin: "Unpin",
    selectedCount: (n) => `${n} selected`,
    clear: "Clear",
    maxReached: "Maximum reached",
    addAnother: "Add another",
    removeChip: (label) => `Remove ${label}`,
    moreCount: (n) => `+${n}`,
    clearAll: "Clear all",
};

/** Choose several models. The same control as `Picker` with `multiple`, taking a model's field names. */
export function ModelMultiSelect({ options, className, labels, filters, renderFooter, renderHeader, ...rest }: ModelMultiSelectProps) {
    const L = mergeLabels(DEFAULT_LABELS, labels);
    const pickerOptions = useMemo(() => toPickerOptions(options), [options]);
    const pickerFilters = useMemo(() => toPickerFilters(filters, options), [filters, options]);
    return (
        <Picker
            {...rest}
            multiple
            options={pickerOptions}
            searchable
            filters={pickerFilters}
            header={renderHeader?.()}
            footer={renderFooter}
            labels={{ ...L, groups: L.all }}
            className={cn("w-64", className)}
            dataYunui="model-multi-select-panel"
        />
    );
}

export default ModelMultiSelect;
