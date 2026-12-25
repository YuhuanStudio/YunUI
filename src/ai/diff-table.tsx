"use client";

import type { ReactNode } from "react";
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
  const requestStatus = stateText(state, labels ?? {}, resultCount ?? changeCount);

  const toggleRow = (row: DiffTableRow) => {
    if (locked || row.disabled || row.change === "unchanged" || !onSelectionChange) return;
    const next = new Set(selectedValues);
    if (next.has(row.id)) next.delete(row.id);
    else next.add(row.id);
    // Keep stable host IDs in table order; ignore stale IDs and unchanged rows.
    onSelectionChange(selectableRows.filter((candidate) => next.has(candidate.id)).map((candidate) => candidate.id));
  };

  const renderRow = (row: DiffTableRow) => {
    const changed = row.change !== "unchanged";
    const included = changed && !row.disabled && selected.has(row.id);
    const removed = row.change === "remove";
    const interactive = changed && !row.disabled && !locked && Boolean(onSelectionChange);
    const tint = included ? (removed ? "bg-error-soft" : "bg-success-soft") : "";
    const accessibleLabel = row.accessibleLabel ?? row.primary;

    return (
      <tr
        key={row.id}
        tabIndex={interactive ? 0 : undefined}
        aria-label={changed ? (labels?.includeRow?.(accessibleLabel) ?? `Include change: ${accessibleLabel}`) : undefined}
        aria-selected={changed ? included : undefined}
        aria-disabled={changed && !interactive ? true : undefined}
        onClick={interactive ? () => toggleRow(row) : undefined}
        onKeyDown={interactive ? (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggleRow(row);
          }
        } : undefined}
        className={cn(
          "border-b border-hairline transition-colors duration-(--dur-fast) last:border-0 focus-ring-inset",
          tint,
          interactive && "cursor-pointer",
          interactive && !included && "hover:bg-hover",
        )}
      >
        <td className="break-words px-3 py-2 text-ui font-medium tabular-nums text-foreground @max-[320px]/diff:px-2">{row.primary}</td>
        <td className="px-3 py-2 @max-[320px]/diff:px-2">
          <span className="flex min-w-0 items-center gap-1.5 text-xs text-soft">
            {row.categoryTone ? <span className={cn("size-1.5 shrink-0 rounded-full", CATEGORY_TONE[row.categoryTone])} aria-hidden="true" /> : null}
            <span className="min-w-0 truncate" title={typeof row.category === "string" ? row.category : undefined}>{row.category}</span>
          </span>
        </td>
        <td className="px-3 py-2 text-ui text-soft @max-[320px]/diff:px-2">
          <span className="flex items-center justify-between gap-2">
            <span className={cn("min-w-0 truncate", included && removed && "line-through")} title={typeof row.secondary === "string" ? row.secondary : undefined}>{row.secondary}</span>
            {changed ? <IncludedMark included={included} tone={removed ? "error" : "success"} /> : null}
          </span>
        </td>
      </tr>
    );
  };

  return (
    <div className={cn("@container/diff w-full max-w-[380px]", className)} data-yunui="diff-table" data-diff-state={state}>
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 border-b border-hairline px-3 py-2">
          <span className="min-w-0 text-ui font-semibold text-foreground">{labels?.title ?? "Proposed changes"}</span>
          {state === "idle" && changeCount > 0 ? <span className="text-2xs text-muted-foreground">{labels?.hint ?? "Select the changes to apply"}</span> : null}
        </div>

        {rows.length === 0 ? (
          <StateMessage size="line" title={labels?.empty ?? "No changes"} />
        ) : (
          <table className="w-full table-fixed border-collapse text-left">
            <colgroup>
              <col className="w-[34%] @max-[320px]/diff:w-[40%]" />
              <col className="w-[30%] @max-[320px]/diff:w-[28%]" />
              <col className="w-[36%] @max-[320px]/diff:w-[32%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-hairline">
                {[labels?.primaryColumn ?? "Item", labels?.categoryColumn ?? "Category", labels?.secondaryColumn ?? "Details"].map((heading, index) => (
                  <th key={index} scope="col" className="truncate px-3 py-1.5 text-2xs font-medium text-muted-foreground @max-[320px]/diff:px-2">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>{rows.map(renderRow)}</tbody>
          </table>
        )}

        <div className="flex min-h-11 items-center justify-between gap-3 border-t border-hairline px-3 py-2 @max-[320px]/diff:flex-wrap">
          {state === "idle" ? (
            <>
              <span className="min-w-0 text-xs tabular-nums text-muted-foreground @max-[320px]/diff:w-full" aria-live="polite">
                {labels?.selectionSummary?.(removals, additions) ?? `${removals} ${removals === 1 ? "removal" : "removals"} · ${additions} ${additions === 1 ? "addition" : "additions"}`}
              </span>
              <span className="flex shrink-0 items-center gap-1 @max-[320px]/diff:ml-auto">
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
