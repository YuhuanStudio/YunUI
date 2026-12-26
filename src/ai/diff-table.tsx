"use client";

import { useId, type KeyboardEvent, type ReactNode } from "react";
import { Check } from "lucide-react";
import { Button } from "../primitives";
import { StateMessage } from "../primitives/state-message";
import { cn } from "../lib/cn";

/** Host-provided row in a proposed data change. */
export type DiffTableState = "idle" | "busy" | "applied" | "error" | "cancelled" | "disabled";
export type DiffTableChange = "remove" | "add" | "unchanged";
export type DiffTableCategoryTone = "accent" | "muted" | "warning";

export interface DiffTableRow {
  /** Stable host ID used by `selectedIds` and callbacks. */
  id: string;
  /** Primary cell and default accessible name for the row control. */
  primary: string;
  category: ReactNode;
  secondary: ReactNode;
  change: DiffTableChange;
  categoryTone?: DiffTableCategoryTone;
  accessibleLabel?: string;
  /** Keeps a changed row visible as context; it cannot be selected or applied. */
  disabled?: boolean;
}

export interface DiffTableLabels {
  title?: ReactNode;
  hint?: ReactNode;
  /** The word before a row that would be taken away. Default "Remove". */
  remove?: string;
  /** And before one that would be added. Default "Add". */
  add?: string;
  /** Naming any column draws the rows as a table with these heads, in place of the sentences. */
  primaryColumn?: ReactNode;
  categoryColumn?: ReactNode;
  secondaryColumn?: ReactNode;
  selectionSummary?: (removals: number, additions: number) => ReactNode;
  apply?: (count: number) => ReactNode;
  reject?: ReactNode;
  applied?: (count: number) => ReactNode;
  busy?: ReactNode;
  error?: ReactNode;
  cancelled?: ReactNode;
  disabled?: ReactNode;
  includeRow?: (label: string) => string;
  /** When there are no rows. */
  empty?: ReactNode;
}

export interface DiffTableProps {
  rows: readonly DiffTableRow[];
  /** Controlled IDs for included additions/removals. */
  selectedIds: readonly string[];
  onSelectionChange?: (selectedIds: readonly string[]) => void;
  /** Host callbacks; the component never marks a request successful itself. */
  onApply?: (selectedIds: readonly string[]) => void;
  onReject?: (selectedIds: readonly string[]) => void;
  state?: DiffTableState;
  /** Optional host-rendered request detail for non-idle states. */
  statusMessage?: ReactNode;
  /** Use when the host clears `selectedIds` after apply but wants to retain result count. */
  resultCount?: number;
  labels?: DiffTableLabels;
  className?: string;
}

const CATEGORY_TONE: Record<DiffTableCategoryTone, string> = {
  accent: "bg-accent",
  muted: "bg-muted-foreground",
  warning: "bg-warning-solid-medium",
};

function IncludedMark({ included, tone }: { included: boolean; tone: "error" | "success" }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-4 shrink-0 items-center justify-center rounded-md border border-border bg-card transition-colors duration-(--dur-fast)",
        included && (tone === "error" ? "text-error" : "text-success"),
      )}
    >
      {included ? <Check aria-hidden="true" className="size-3" strokeWidth={3} /> : null}
    </span>
  );
}

function stateText(state: DiffTableState, labels: DiffTableLabels, count: number) {
  if (state === "busy") return labels.busy ?? "Applying changes…";
  if (state === "applied") return labels.applied?.(count) ?? `${count} ${count === 1 ? "edit" : "edits"} applied`;
  if (state === "error") return labels.error ?? "Could not apply changes";
  if (state === "cancelled") return labels.cancelled ?? "Changes cancelled";
  if (state === "disabled") return labels.disabled ?? "Changes unavailable";
  return null;
}

/**
 * Review proposed row changes while keeping selection, apply/reject requests,
 * and request outcomes under host control. Adapted from the pinned MIT source
 * `reference/beautiful-ui/components/primitives/DiffTable.tsx` at
 * `44a274e598395ab61e7c96c26fda2758780253b7`.
 */
export function DiffTable({
  rows,
  selectedIds,
  onSelectionChange,
  onApply,
  onReject,
  state = "idle",
  statusMessage,
  resultCount,
  labels,
  className,
}: DiffTableProps) {
  const titleId = useId();
  const selected = new Set(selectedIds);
  const changeRows = rows.filter((row) => row.change !== "unchanged");
  // Disabled rows stay visible as context, but cannot be included in an apply request.
  const selectableRows = changeRows.filter((row) => !row.disabled);
  const validSelected = selectableRows.filter((row) => selected.has(row.id));
  const selectedValues = validSelected.map((row) => row.id);
  const removals = validSelected.filter((row) => row.change === "remove").length;
  const additions = validSelected.filter((row) => row.change === "add").length;
  const changeCount = removals + additions;
  const locked = state !== "idle";
  // A host that names its columns has columns to show; otherwise each row says in words what would happen to it.
  const columns = Boolean(labels?.primaryColumn || labels?.categoryColumn || labels?.secondaryColumn);
  const requestStatus = stateText(state, labels ?? {}, resultCount ?? changeCount);

  const toggleRow = (row: DiffTableRow) => {
    if (locked || row.disabled || row.change === "unchanged" || !onSelectionChange) return;
    const next = new Set(selectedValues);
    if (next.has(row.id)) next.delete(row.id);
    else next.add(row.id);
    // Keep stable host IDs in table order; ignore stale IDs and unchanged rows.
    onSelectionChange(selectableRows.filter((candidate) => next.has(candidate.id)).map((candidate) => candidate.id));
  };

  const rowProps = (row: DiffTableRow, interactive: boolean, included: boolean) => {
    const changed = row.change !== "unchanged";
    const accessibleLabel = row.accessibleLabel ?? row.primary;
    return {
      tabIndex: interactive ? 0 : undefined,
      "aria-label": changed ? (labels?.includeRow?.(accessibleLabel) ?? `Include change: ${accessibleLabel}`) : undefined,
      "aria-selected": changed ? included : undefined,
      "aria-disabled": changed && !interactive ? true : undefined,
      onClick: interactive ? () => toggleRow(row) : undefined,
      onKeyDown: interactive ? (event: KeyboardEvent) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggleRow(row);
        }
      } : undefined,
    };
  };

  const renderLine = (row: DiffTableRow) => {
    const changed = row.change !== "unchanged";
    const included = changed && !row.disabled && selected.has(row.id);
    const interactive = changed && !row.disabled && !locked && Boolean(onSelectionChange);
    const verb = changed ? (row.change === "remove" ? labels?.remove ?? "Remove" : labels?.add ?? "Add") : null;
    return (
      <div key={row.id} {...rowProps(row, interactive, included)} role={changed ? "checkbox" : undefined} aria-checked={changed ? included : undefined} aria-selected={undefined} className={cn("flex min-w-0 items-start gap-2 rounded-xl px-2 py-1.5 transition-colors duration-(--dur-fast) focus-ring-inset", interactive && "cursor-pointer hover:bg-hover", changed && row.disabled && "opacity-50")}>
        <span className="flex h-5 w-4 shrink-0 items-center justify-center">{changed ? <IncludedMark included={included} tone={row.change === "remove" ? "error" : "success"} /> : null}</span>
        <span className="min-w-0 flex-1">
          <span className="block break-words text-ui leading-5 text-foreground">{verb ? `${verb} ` : null}{row.primary}</span>
          <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
            {row.categoryTone ? <span className={cn("size-1.5 shrink-0 rounded-full", CATEGORY_TONE[row.categoryTone])} aria-hidden="true" /> : null}
            <span className="min-w-0 break-words">{row.category}</span>
            {row.secondary != null && row.secondary !== "" ? <><span aria-hidden="true">·</span><span className="min-w-0 break-words">{row.secondary}</span></> : null}
          </span>
        </span>
      </div>
    );
  };

  const renderRow = (row: DiffTableRow) => {
    const changed = row.change !== "unchanged";
    const included = changed && !row.disabled && selected.has(row.id);
    const removed = row.change === "remove";
    const interactive = changed && !row.disabled && !locked && Boolean(onSelectionChange);
    // The fill says what kind of change the row is, the box alone whether it is taken: never two marks for one thing.
    const tint = !changed || row.disabled ? "" : removed ? "bg-error-soft" : "bg-success-soft";

    return (
      <tr
        key={row.id}
        {...rowProps(row, interactive, included)}
        className={cn(
          "transition-colors duration-(--dur-fast) focus-ring-inset [&>td:first-child]:rounded-l-xl [&>td:last-child]:rounded-r-xl",
          tint,
          interactive && "cursor-pointer",
          !changed && "hover:bg-hover",
          // Where three columns would cut the words, the row is stacked: the item, then its category and details.
          "@max-[376px]/diff:grid @max-[376px]/diff:grid-cols-[auto_minmax(0,1fr)] @max-[376px]/diff:items-center @max-[376px]/diff:gap-x-3 @max-[376px]/diff:rounded-xl @max-[376px]/diff:py-1.5 @max-[376px]/diff:[&>td]:rounded-none! @max-[376px]/diff:[&>td]:py-0.5",
        )}
      >
        <td className="break-words px-2 py-2 text-ui font-medium tabular-nums text-foreground @max-[376px]/diff:col-span-2">{row.primary}</td>
        <td className="px-2 py-2 @max-[376px]/diff:max-w-32 @max-[376px]/diff:pr-0">
          <span className="flex min-w-0 items-center gap-1.5 text-xs text-soft">
            {row.categoryTone ? <span className={cn("size-1.5 shrink-0 rounded-full", CATEGORY_TONE[row.categoryTone])} aria-hidden="true" /> : null}
            <span className="min-w-0 truncate" title={typeof row.category === "string" ? row.category : undefined}>{row.category}</span>
          </span>
        </td>
        <td className="px-2 py-2 text-ui text-soft">
          <span className="flex items-center justify-between gap-2">
            <span className="min-w-0 break-words">{row.secondary}</span>
            {changed ? <IncludedMark included={included} tone={removed ? "error" : "success"} /> : null}
          </span>
        </td>
      </tr>
    );
  };

  return (
    <div className={cn("@container/diff w-full max-w-[380px]", className)} data-yunui="diff-table" data-diff-state={state}>
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 px-3 pb-2 pt-3">
          <span id={titleId} className="min-w-0 text-ui font-semibold text-foreground">{labels?.title ?? "Proposed changes"}</span>
          {state === "idle" && changeCount > 0 ? <span className="text-2xs text-muted-foreground">{labels?.hint ?? "Select the changes to apply"}</span> : null}
        </div>

        {rows.length === 0 ? (
          <StateMessage size="line" title={labels?.empty ?? "No changes"} />
        ) : !columns ? (
          <div role="group" aria-labelledby={titleId} className="flex flex-col px-2">
            {rows.map(renderLine)}
          </div>
        ) : (
          <div className="px-1">
          <table className="w-full table-fixed border-separate border-spacing-x-0 border-spacing-y-1 text-left @max-[376px]/diff:block">
            <colgroup>
              <col className="w-[34%]" />
              <col className="w-[26%]" />
              <col className="w-[40%]" />
            </colgroup>
            <thead className="@max-[376px]/diff:sr-only">
              <tr>
                {[labels?.primaryColumn ?? "Item", labels?.categoryColumn ?? "Category", labels?.secondaryColumn ?? "Details"].map((heading, index) => (
                  <th key={index} scope="col" className="truncate px-2 py-1 text-2xs font-medium text-muted-foreground">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="@max-[376px]/diff:flex @max-[376px]/diff:flex-col @max-[376px]/diff:gap-1">{rows.map(renderRow)}</tbody>
          </table>
          </div>
        )}

        <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 pb-2 pt-1">
          {state === "idle" ? (
            <>
              <span className="whitespace-nowrap text-xs tabular-nums text-muted-foreground" aria-live="polite">
                {labels?.selectionSummary?.(removals, additions) ?? `${removals} ${removals === 1 ? "removal" : "removals"} · ${additions} ${additions === 1 ? "addition" : "additions"}`}
              </span>
              <span className="ml-auto flex shrink-0 items-center gap-1">
                {onReject ? <Button type="button" variant="ghost" size="sm" onClick={() => onReject(selectedValues)}>{labels?.reject ?? "Reject"}</Button> : null}
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={!onApply || changeCount === 0}
                  onClick={() => { if (onApply && changeCount > 0) onApply(selectedValues); }}
                >
                  {labels?.apply?.(changeCount) ?? `Apply ${changeCount} ${changeCount === 1 ? "change" : "changes"}`}
                </Button>
              </span>
            </>
          ) : (
            <span role="status" aria-live="polite" className={cn("min-w-0 text-xs", state === "error" ? "text-error" : "text-muted-foreground")}>
              {statusMessage ?? requestStatus}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default DiffTable;
