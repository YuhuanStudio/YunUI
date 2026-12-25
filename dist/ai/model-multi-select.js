"use client";
import { jsx, jsxs } from 'react/jsx-runtime';
import { useId, useMemo } from 'react';
import { X, ChevronDown } from 'lucide-react';
import { cn } from '../lib/cn.js';
import { mergeLabels } from '../lib/merge-labels.js';
import { PickerShell } from './model-picker.js';

const DEFAULT_LABELS = {
  placeholder: "Select models",
  search: "Search models\u2026",
  clearSearch: "Clear",
  clearFilters: "Clear filters",
  all: "All",
  filters: "Filters",
  pinned: "Pinned",
  noResults: "No models found",
  pin: "Pin",
  unpin: "Unpin",
  selectedCount: (n) => `${n} selected`,
  clear: "Clear",
  maxReached: "Maximum reached",
  removeChip: (label) => `Remove ${label}`,
  moreCount: (n) => `+${n}`,
  clearAll: "Clear all"
};
function ModelMultiSelect({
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
  disabled
}) {
  const L = mergeLabels(DEFAULT_LABELS, labels);
  const idPrefix = `yunui-mms-${useId()}`;
  const valueSet = useMemo(() => new Set(value), [value]);
  const atMax = max != null && value.length >= max;
  const byId = useMemo(() => new Map(options.map((o) => [o.id, o])), [options]);
  const toggle = (id) => {
    if (valueSet.has(id)) onChange(value.filter((v) => v !== id));
    else if (!atMax) onChange([...value, id]);
  };
  const remove = (id) => onChange(value.filter((v) => v !== id));
  const shown = value.slice(0, Math.max(0, maxChips));
  const hidden = value.slice(shown.length);
  return /* @__PURE__ */ jsx(
    PickerShell,
    {
      options,
      selected: valueSet,
      multi: true,
      atMax,
      onPick: toggle,
      className,
      labels: L,
      pinned,
      onTogglePin,
      filters,
      renderHeader,
      renderFooter,
      align,
      disabled,
      footer: {
        status: L.selectedCount(value.length),
        note: atMax ? L.maxReached : void 0,
        actions: value.length > 0 ? /* @__PURE__ */ jsx("button", { type: "button", onClick: () => onChange([]), className: "rounded-md px-1.5 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring", children: L.clear }) : void 0
      },
      onBackspaceEmpty: value.length > 0 ? () => onChange(value.slice(0, -1)) : void 0,
      idPrefix,
      dataYunui: "model-multi-select-panel",
      renderTrigger: ({ isOpen, setIsOpen, triggerRef, listboxId }) => /* @__PURE__ */ jsxs(
        "div",
        {
          "data-yunui": "model-multi-select-trigger",
          onClick: () => !disabled && setIsOpen((o) => !o),
          className: cn(
            "flex items-center gap-2 px-3 py-2 min-h-[2.875rem] bg-card border rounded-xl text-sm w-full cursor-pointer shadow-sm hover:shadow-md transition-[color,background-color,border-color,box-shadow] duration-(--dur-fast) ease-(--ease-standard) focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background",
            isOpen ? "border-ring/60 ring-2 ring-ring/25" : "border-border hover:border-ring",
            disabled && "pointer-events-none cursor-default opacity-60"
          ),
          children: [
            /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 flex-nowrap items-center gap-1 overflow-hidden", children: [
              shown.map((id) => {
                const o = byId.get(id);
                const label = o?.label ?? id;
                return /* @__PURE__ */ jsxs("span", { "data-yunui": "model-multi-select-chip", className: "inline-flex min-w-0 max-w-full shrink items-center gap-1.5 rounded-lg bg-muted py-1 pl-2 pr-1 text-xs font-medium", children: [
                  o?.icon,
                  /* @__PURE__ */ jsx("span", { className: "min-w-0 max-w-36 truncate", children: label }),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      disabled,
                      onClick: (e) => {
                        e.stopPropagation();
                        remove(id);
                      },
                      "aria-label": L.removeChip(label),
                      className: "inline-flex size-5 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      children: /* @__PURE__ */ jsx(X, { size: 11, "aria-hidden": "true" })
                    }
                  )
                ] }, id);
              }),
              hidden.length > 0 && /* @__PURE__ */ jsx(
                "span",
                {
                  "data-yunui": "model-multi-select-more",
                  title: hidden.map((id) => byId.get(id)?.label ?? id).join(", "),
                  className: "inline-flex shrink-0 items-center rounded-lg bg-muted px-2 py-1 text-xs font-medium tabular-nums text-muted-foreground",
                  children: L.moreCount(hidden.length)
                }
              ),
              value.length === 0 && /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate text-muted-foreground", children: L.placeholder })
            ] }),
            value.length > 0 && /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                disabled,
                onClick: (e) => {
                  e.stopPropagation();
                  onChange([]);
                },
                title: L.clearAll,
                "aria-label": L.clearAll,
                className: "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
                children: /* @__PURE__ */ jsx(X, { size: 13, "aria-hidden": "true" })
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                ref: triggerRef,
                type: "button",
                disabled,
                onClick: (e) => {
                  e.stopPropagation();
                  setIsOpen((o) => !o);
                },
                "aria-expanded": isOpen,
                "aria-haspopup": "listbox",
                "aria-controls": isOpen ? listboxId : void 0,
                "aria-label": value.length > 0 ? `${L.placeholder} (${L.selectedCount(value.length)})` : L.placeholder,
                className: "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
                children: /* @__PURE__ */ jsx(ChevronDown, { size: 14, "aria-hidden": "true", className: cn("transition-transform", isOpen && "rotate-180") })
              }
            )
          ]
        }
      )
    }
  );
}
var model_multi_select_default = ModelMultiSelect;

export { ModelMultiSelect, model_multi_select_default as default };
//# sourceMappingURL=model-multi-select.js.map
//# sourceMappingURL=model-multi-select.js.map