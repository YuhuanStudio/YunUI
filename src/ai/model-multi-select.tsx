"use client";

import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { ChevronDown, X } from "lucide-react";
import { cn } from "../lib/cn";
import { mergeLabels } from "../lib/merge-labels";
import { PickerContent, PickerPanel } from "./model-picker";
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
    /** Accessible name of the trigger's clear-all button. */
    clearAll?: string;
    /** Screen-reader result count, e.g. `(n) => \`${n} models\``. */
    resultCount?: (count: number) => string;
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
    /** Capability filters: up to three show as a compact chip row under the search, more collapse into a funnel menu. */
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
    disabled?: boolean;
}

const DEFAULT_LABELS: Required<ModelMultiSelectLabels> = {
    placeholder: "Select models",
    search: "Search models…",
    clearSearch: "Clear",
    clearFilters: "Clear filters",
    all: "All",
    filters: "Filters",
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
    clearAll: "Clear all",
    resultCount: (n) => `${n} results`,
};

/** A generic, searchable multi-model picker: removable chips in the trigger and a search-first
 *  popover with checkbox rows, grouped headers, filters, pinning and an optional selection cap. */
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
    disabled,
}: ModelMultiSelectProps) {
    const L: Required<ModelMultiSelectLabels> = mergeLabels(DEFAULT_LABELS, labels);
    const [isOpen, setIsOpen] = useState(false);
    const open = isOpen && !disabled;
    const idPrefix = `yunui-mms-${useId()}`;
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);

    const valueSet = useMemo(() => new Set(value), [value]);
    const atMax = max != null && value.length >= max;
    const byId = useMemo(() => new Map(options.map((o) => [o.id, o] as const)), [options]);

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
    const groupAllSelected = (opts: ModelSelectOption[]) => {
        const ids = opts.filter((o) => !o.disabled).map((o) => o.id);
        return ids.length > 0 && ids.every((id) => valueSet.has(id));
    };

    const shown = value.slice(0, Math.max(0, maxChips));
    const hidden = value.slice(shown.length);

    return (
        <div ref={rootRef} className={cn("relative w-64", className)}>
            <PopoverPrimitive.Root open={open} onOpenChange={setIsOpen}>
                <PopoverPrimitive.Anchor asChild>
                    <div
                        data-yunui="model-multi-select-trigger"
                        onClick={() => !disabled && setIsOpen((o) => !o)}
                        className={cn(
                            "flex min-h-9 w-full cursor-pointer items-center gap-1 rounded-lg border bg-card py-1 pl-1.5 pr-1 text-sm transition-[color,background-color,border-color,box-shadow] duration-(--dur-fast) ease-(--ease-standard) focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background",
                            open ? "border-ring/60 ring-2 ring-ring/25" : "border-border hover:border-ring",
                            disabled && "pointer-events-none cursor-default opacity-60",
                        )}
                    >
                        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
                            {shown.map((id) => {
                                const o = byId.get(id);
                                const label = o?.label ?? id;
                                return (
                                    <span key={id} data-yunui="model-multi-select-chip" className="inline-flex h-6 max-w-full items-center gap-1 rounded-md bg-muted pl-1.5 pr-0.5 text-xs font-medium">
                                        {o?.icon != null && o.icon !== false && (
                                            <span className="inline-flex size-4 shrink-0 items-center justify-center [&>*]:max-h-full [&>*]:max-w-full">{o.icon}</span>
                                        )}
                                        <span className="min-w-0 max-w-36 truncate">{label}</span>
                                        <button
                                            type="button"
                                            disabled={disabled}
                                            onClick={(e) => { e.stopPropagation(); remove(id); }}
                                            aria-label={L.removeChip(label)}
                                            className="inline-flex size-5 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        >
                                            <X size={11} aria-hidden="true" />
                                        </button>
                                    </span>
                                );
                            })}
                            {hidden.length > 0 && (
                                <span
                                    data-yunui="model-multi-select-more"
                                    title={hidden.map((id) => byId.get(id)?.label ?? id).join(", ")}
                                    className="inline-flex h-6 shrink-0 items-center rounded-md bg-muted px-1.5 text-xs font-medium tabular-nums text-muted-foreground"
                                >
                                    {L.moreCount(hidden.length)}
                                </span>
                            )}
                            {value.length === 0 && <span className="min-w-0 truncate px-1 text-muted-foreground">{L.placeholder}</span>}
                        </div>
                        {value.length > 0 && (
                            <button
                                type="button"
                                disabled={disabled}
                                onClick={(e) => { e.stopPropagation(); onChange([]); }}
                                title={L.clearAll}
                                aria-label={L.clearAll}
                                className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <X size={13} aria-hidden="true" />
                            </button>
                        )}
                        <PopoverPrimitive.Trigger asChild>
                            <button
                                ref={triggerRef}
                                type="button"
                                disabled={disabled}
                                onClick={(e) => e.stopPropagation()}
                                aria-haspopup="listbox"
                                aria-label={value.length > 0 ? `${L.placeholder} (${L.selectedCount(value.length)})` : L.placeholder}
                                className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <ChevronDown size={14} aria-hidden="true" className={cn("transition-transform", open && "rotate-180")} />
                            </button>
                        </PopoverPrimitive.Trigger>
                    </div>
                </PopoverPrimitive.Anchor>
                <PickerContent align={align} rootRef={rootRef} ariaLabel={L.placeholder} dataYunui="model-multi-select-panel">
                    <PickerPanel
                        options={options}
                        selected={valueSet}
                        multi
                        atMax={atMax}
                        onPick={toggle}
                        pinned={pinned}
                        onTogglePin={onTogglePin}
                        filters={filters}
                        labels={L}
                        renderHeader={renderHeader}
                        renderFooter={renderFooter}
                        onToggleGroup={max == null ? toggleGroup : undefined}
                        groupAllSelected={groupAllSelected}
                        selectAllLabel={L.selectAll}
                        footer={{
                            status: L.selectedCount(value.length),
                            note: atMax ? L.maxReached : undefined,
                            actions: value.length > 0 ? (
                                <button type="button" onClick={() => onChange([])} className="rounded-md px-1.5 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                    {L.clear}
                                </button>
                            ) : undefined,
                        }}
                        onBackspaceEmpty={value.length > 0 ? () => onChange(value.slice(0, -1)) : undefined}
                        onEscape={() => setIsOpen(false)}
                        idPrefix={idPrefix}
                        dataYunui="model-multi-select-body"
                    />
                </PickerContent>
            </PopoverPrimitive.Root>
        </div>
    );
}

export default ModelMultiSelect;
