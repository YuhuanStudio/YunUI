import * as React from 'react';
import { ReactNode } from 'react';

interface ModelSelectOption {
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
interface ModelSelectFilter {
    key: string;
    /** Chip content (e.g. a capability badge). */
    node: ReactNode;
    title?: string;
    /** Whether an option satisfies this filter (all active filters must pass). */
    match: (option: ModelSelectOption) => boolean;
}
interface ModelSelectLabels {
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
interface ModelSelectProps {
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
/** A generic, searchable model picker: a search-first popover with one grouped list,
 *  compact capability filters and a pinned section. Domain-agnostic. */
declare function ModelSelect({ options, value, onChange, className, labels, pinned, onTogglePin, filters, renderFooter, renderHeader, filterResetKey, align, }: ModelSelectProps): React.JSX.Element;

interface ModelMultiSelectLabels {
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
    /** Footer count, e.g. `(n) => \`${n} selected\``. */
    selectedCount?: (count: number) => string;
    /** Footer button that clears the whole selection. */
    clear?: string;
    /** Footer note shown when `max` is reached. */
    maxReached?: string;
    /** Accessible name of a chip's remove button. */
    removeChip?: (label: string) => string;
    /** Text of the collapsed-chips counter, e.g. `(n) => \`+${n}\``. */
    moreCount?: (count: number) => string;
    /** Accessible name of the trigger's clear-all button. */
    clearAll?: string;
    /** Screen-reader result count, e.g. `(n) => \`${n} models\``. */
    resultCount?: (count: number) => string;
}
interface ModelMultiSelectProps {
    options: ModelSelectOption[];
    /** Selected option ids, in selection order. */
    value: string[];
    onChange: (ids: string[]) => void;
    className?: string;
    labels?: ModelMultiSelectLabels;
    /** Controlled pinned ids. Pass with `onTogglePin` to show the pin column. */
    pinned?: string[];
    onTogglePin?: (id: string) => void;
    /** Capability filters: a funnel menu beside the search (a count badge shows how many are on, the active ones list under the search). */
    filters?: ModelSelectFilter[];
    /** Maximum number of selected models; further rows are disabled once reached. */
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
    disabled?: boolean;
}
/** A generic, searchable multi-model picker: removable chips in the trigger and a search-first
 *  popover with check-mark rows, grouped headers, filters, pinning and an optional selection cap. */
declare function ModelMultiSelect({ options, value, onChange, className, labels, pinned, onTogglePin, filters, max, maxChips, renderFooter, renderHeader, align, disabled, }: ModelMultiSelectProps): React.JSX.Element;

export { ModelMultiSelect, type ModelMultiSelectLabels, type ModelMultiSelectProps, ModelSelect, type ModelSelectFilter, type ModelSelectLabels, type ModelSelectOption, type ModelSelectProps };
