"use client";
import { StateMessage } from './chunk-USTLOWT6.js';
import { Button } from './chunk-IERJ7TNA.js';
import { cn } from './chunk-B6TUHL4I.js';
import { Check } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var CATEGORY_TONE = {
  accent: "bg-accent",
  muted: "bg-muted-foreground",
  warning: "bg-warning-solid-medium"
};
function IncludedMark({ included, tone }) {
  return /* @__PURE__ */ jsx(
    "span",
    {
      "aria-hidden": "true",
      className: cn(
        "flex size-4 shrink-0 items-center justify-center rounded-md border border-border bg-card transition-colors duration-(--dur-fast)",
        included && (tone === "error" ? "text-error" : "text-success")
      ),
      children: included ? /* @__PURE__ */ jsx(Check, { "aria-hidden": "true", className: "size-3", strokeWidth: 3 }) : null
    }
  );
}
function stateText(state, labels, count) {
  if (state === "busy") return labels.busy ?? "Applying changes\u2026";
  if (state === "applied") return labels.applied?.(count) ?? `${count} ${count === 1 ? "edit" : "edits"} applied`;
  if (state === "error") return labels.error ?? "Could not apply changes";
  if (state === "cancelled") return labels.cancelled ?? "Changes cancelled";
  if (state === "disabled") return labels.disabled ?? "Changes unavailable";
  return null;
}
function DiffTable({
  rows,
  selectedIds,
  onSelectionChange,
  onApply,
  onReject,
  state = "idle",
  statusMessage,
  resultCount,
  labels,
  className
}) {
  const selected = new Set(selectedIds);
  const changeRows = rows.filter((row) => row.change !== "unchanged");
  const selectableRows = changeRows.filter((row) => !row.disabled);
  const validSelected = selectableRows.filter((row) => selected.has(row.id));
  const selectedValues = validSelected.map((row) => row.id);
  const removals = validSelected.filter((row) => row.change === "remove").length;
  const additions = validSelected.filter((row) => row.change === "add").length;
  const changeCount = removals + additions;
  const locked = state !== "idle";
  const requestStatus = stateText(state, labels ?? {}, resultCount ?? changeCount);
  const toggleRow = (row) => {
    if (locked || row.disabled || row.change === "unchanged" || !onSelectionChange) return;
    const next = new Set(selectedValues);
    if (next.has(row.id)) next.delete(row.id);
    else next.add(row.id);
    onSelectionChange(selectableRows.filter((candidate) => next.has(candidate.id)).map((candidate) => candidate.id));
  };
  const renderRow = (row) => {
    const changed = row.change !== "unchanged";
    const included = changed && !row.disabled && selected.has(row.id);
    const removed = row.change === "remove";
    const interactive = changed && !row.disabled && !locked && Boolean(onSelectionChange);
    const tint = included ? removed ? "bg-error-soft" : "bg-success-soft" : "";
    const accessibleLabel = row.accessibleLabel ?? row.primary;
    return /* @__PURE__ */ jsxs(
      "tr",
      {
        tabIndex: interactive ? 0 : void 0,
        "aria-label": changed ? labels?.includeRow?.(accessibleLabel) ?? `Include change: ${accessibleLabel}` : void 0,
        "aria-selected": changed ? included : void 0,
        "aria-disabled": changed && !interactive ? true : void 0,
        onClick: interactive ? () => toggleRow(row) : void 0,
        onKeyDown: interactive ? (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggleRow(row);
          }
        } : void 0,
        className: cn(
          "border-b border-hairline transition-colors duration-(--dur-fast) last:border-0 focus-ring-inset",
          tint,
          interactive && "cursor-pointer",
          interactive && !included && "hover:bg-hover"
        ),
        children: [
          /* @__PURE__ */ jsx("td", { className: "break-words px-3 py-2 text-ui font-medium tabular-nums text-foreground @max-[320px]/diff:px-2", children: row.primary }),
          /* @__PURE__ */ jsx("td", { className: "px-3 py-2 @max-[320px]/diff:px-2", children: /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 items-center gap-1.5 text-xs text-soft", children: [
            row.categoryTone ? /* @__PURE__ */ jsx("span", { className: cn("size-1.5 shrink-0 rounded-full", CATEGORY_TONE[row.categoryTone]), "aria-hidden": "true" }) : null,
            /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", title: typeof row.category === "string" ? row.category : void 0, children: row.category })
          ] }) }),
          /* @__PURE__ */ jsx("td", { className: "px-3 py-2 text-ui text-soft @max-[320px]/diff:px-2", children: /* @__PURE__ */ jsxs("span", { className: "flex items-center justify-between gap-2", children: [
            /* @__PURE__ */ jsx("span", { className: cn("min-w-0 truncate", included && removed && "line-through"), title: typeof row.secondary === "string" ? row.secondary : void 0, children: row.secondary }),
            changed ? /* @__PURE__ */ jsx(IncludedMark, { included, tone: removed ? "error" : "success" }) : null
          ] }) })
        ]
      },
      row.id
    );
  };
  return /* @__PURE__ */ jsx("div", { className: cn("@container/diff w-full max-w-[380px]", className), "data-yunui": "diff-table", "data-diff-state": state, children: /* @__PURE__ */ jsxs("div", { className: "relative overflow-hidden rounded-2xl border border-border bg-card", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-baseline justify-between gap-x-3 border-b border-hairline px-3 py-2", children: [
      /* @__PURE__ */ jsx("span", { className: "min-w-0 text-ui font-semibold text-foreground", children: labels?.title ?? "Proposed changes" }),
      state === "idle" && changeCount > 0 ? /* @__PURE__ */ jsx("span", { className: "text-2xs text-muted-foreground", children: labels?.hint ?? "Select the changes to apply" }) : null
    ] }),
    rows.length === 0 ? /* @__PURE__ */ jsx(StateMessage, { size: "line", title: labels?.empty ?? "No changes" }) : /* @__PURE__ */ jsxs("table", { className: "w-full table-fixed border-collapse text-left", children: [
      /* @__PURE__ */ jsxs("colgroup", { children: [
        /* @__PURE__ */ jsx("col", { className: "w-[34%] @max-[320px]/diff:w-[40%]" }),
        /* @__PURE__ */ jsx("col", { className: "w-[30%] @max-[320px]/diff:w-[28%]" }),
        /* @__PURE__ */ jsx("col", { className: "w-[36%] @max-[320px]/diff:w-[32%]" })
      ] }),
      /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { className: "border-b border-hairline", children: [labels?.primaryColumn ?? "Item", labels?.categoryColumn ?? "Category", labels?.secondaryColumn ?? "Details"].map((heading, index) => /* @__PURE__ */ jsx("th", { scope: "col", className: "truncate px-3 py-1.5 text-2xs font-medium text-muted-foreground @max-[320px]/diff:px-2", children: heading }, index)) }) }),
      /* @__PURE__ */ jsx("tbody", { children: rows.map(renderRow) })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "flex min-h-11 items-center justify-between gap-3 border-t border-hairline px-3 py-2 @max-[320px]/diff:flex-wrap", children: state === "idle" ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("span", { className: "min-w-0 text-xs tabular-nums text-muted-foreground @max-[320px]/diff:w-full", "aria-live": "polite", children: labels?.selectionSummary?.(removals, additions) ?? `${removals} ${removals === 1 ? "removal" : "removals"} \xB7 ${additions} ${additions === 1 ? "addition" : "additions"}` }),
      /* @__PURE__ */ jsxs("span", { className: "flex shrink-0 items-center gap-1 @max-[320px]/diff:ml-auto", children: [
        onReject ? /* @__PURE__ */ jsx(Button, { type: "button", variant: "ghost", size: "sm", onClick: () => onReject(selectedValues), children: labels?.reject ?? "Reject" }) : null,
        /* @__PURE__ */ jsx(
          Button,
          {
            type: "button",
            variant: "primary",
            size: "sm",
            disabled: !onApply || changeCount === 0,
            onClick: () => {
              if (onApply && changeCount > 0) onApply(selectedValues);
            },
            children: labels?.apply?.(changeCount) ?? `Apply ${changeCount} ${changeCount === 1 ? "change" : "changes"}`
          }
        )
      ] })
    ] }) : /* @__PURE__ */ jsx("span", { role: "status", "aria-live": "polite", className: cn("min-w-0 text-xs", state === "error" ? "text-error" : "text-muted-foreground"), children: statusMessage ?? requestStatus }) })
  ] }) });
}
var diff_table_default = DiffTable;

export { DiffTable, diff_table_default };
//# sourceMappingURL=chunk-NAATZB2R.js.map
//# sourceMappingURL=chunk-NAATZB2R.js.map