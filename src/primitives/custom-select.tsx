"use client";

import { useMemo } from "react";
import { useYunUI } from "../adapters/context";
import { Picker } from "./picker";

export interface SelectOption {
    /** The value reported to `onChange` when selected. */
    value: string;
    /** Display text for the option. */
    label: string;
    /** Optional leading icon shown next to the label. */
    icon?: React.ReactNode;
    /** Optional secondary line shown under the label. */
    description?: string;
}

interface CustomSelectProps {
    /** The selectable options. */
    options: SelectOption[];
    /** Currently selected value (controlled). */
    value: string;
    /** Called with the chosen option's value. */
    onChange: (value: string) => void;
    /** Placeholder shown when nothing is selected (falls back to i18n default). */
    placeholder?: string;
    /** Show an in-dropdown search box that filters options by label/value. */
    searchable?: boolean;
    className?: string;
    /** `md` 36px, `sm` 28px, as on `Picker`. @defaultValue "md" */
    size?: "sm" | "md";
    /** Disable interaction and dim the control. */
    disabled?: boolean;
    /**
     * Server-backed search. When provided, the component switches to remote mode:
     * it stops filtering `options` locally (the host owns filtering) and instead
     * calls `onSearch` — debounced by `searchDebounceMs` — with the current query
     * so the host can fetch matching options. A search box is shown even without
     * `searchable`. Pair with `loading` to surface the in-flight fetch.
     */
    onSearch?: (query: string) => void;
    /** Debounce (ms) before `onSearch` fires. @defaultValue 250 */
    searchDebounceMs?: number;
    /** In remote mode, show a loading indicator while results are being fetched. */
    loading?: boolean;
    /**
     * Infinite scroll. Called when the options list is scrolled near its end and
     * `hasMore` is true (and no fetch is in flight). The host appends the next
     * page to `options`. Independent of `onSearch` — use either or both.
     */
    onLoadMore?: () => void;
    /** Whether more options can be loaded; gates `onLoadMore` and the footer spinner. */
    hasMore?: boolean;
}

/** `Picker` for one value, as wide as its field and labelled through the adapter. New code can use `Picker` directly. */
export function CustomSelect({ options, placeholder, searchable = false, ...rest }: CustomSelectProps) {
    const t = useYunUI().useT("common.select");
    const labels = useMemo(() => ({
        placeholder: placeholder || t("placeholder"),
        search: t("search"),
        clearSearch: t("clearSearch"),
        noResults: t("noOptions"),
    }), [placeholder, t]);
    return <Picker {...rest} options={options} searchable={searchable} panelWidth="anchor" labels={labels} />;
}
