import * as React from 'react';
import { ReactNode } from 'react';
import { P as PickerChange } from './picker-gJdnXXgJ.js';

interface ModelSelectOption {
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
    /** Heading over the providers in the filter menu. */
    all?: string;
    /** Accessible name of the funnel button that holds the capability filters. */
    filters?: string;
    pinned?: string;
    noResults?: string;
    pin?: string;
    unpin?: string;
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
/** Choose one model. The same control as `Picker`, taking a model's field names. */
declare function ModelSelect({ options, value, onChange, className, labels, filters, renderFooter, renderHeader, filterResetKey, ...rest }: ModelSelectProps): React.JSX.Element;

interface ModelMultiSelectLabels {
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
type ModelMultiSelectChange = PickerChange;
interface ModelMultiSelectProps {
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
/** Choose several models. The same control as `Picker` with `multiple`, taking a model's field names. */
declare function ModelMultiSelect({ options, className, labels, filters, renderFooter, renderHeader, ...rest }: ModelMultiSelectProps): React.JSX.Element;

export { ModelMultiSelect, type ModelMultiSelectChange, type ModelMultiSelectLabels, type ModelMultiSelectProps, ModelSelect, type ModelSelectFilter, type ModelSelectLabels, type ModelSelectOption, type ModelSelectProps };
