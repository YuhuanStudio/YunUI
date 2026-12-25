"use client";
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';
import { useId, useMemo } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../lib/cn.js';
import { mergeLabels } from '../lib/merge-labels.js';
import { PickerShell } from './model-picker.js';

const DEFAULT_LABELS = {
  placeholder: "Select a model",
  search: "Search models\u2026",
  clearSearch: "Clear",
  clearFilters: "Clear filters",
  all: "All",
  filters: "Filters",
  pinned: "Pinned",
  noResults: "No models found",
  pin: "Pin",
  unpin: "Unpin"
};
function ModelSelect({
  options,
  value,
  onChange,
  className,
  labels,
  pinned,
  onTogglePin,
  filters,
  renderFooter,
  renderHeader,
  filterResetKey,
  align = "start"
}) {
  const L = mergeLabels(DEFAULT_LABELS, labels);
  const idPrefix = `yunui-ms-${useId()}`;
  const selected = options.find((o) => o.id === value);
  const selectedSet = useMemo(() => new Set(value ? [value] : []), [value]);
  const pickerLabels = L;
  return /* @__PURE__ */ jsx(
    PickerShell,
    {
      options,
      selected: selectedSet,
      multi: false,
      onPick: onChange,
      className,
      labels: pickerLabels,
      pinned,
      onTogglePin,
      filters,
      renderHeader,
      renderFooter,
      filterResetKey,
      align,
      idPrefix,
      dataYunui: "model-select-panel",
      renderTrigger: ({ isOpen, setIsOpen, triggerRef, listboxId }) => /* @__PURE__ */ jsxs(
        "button",
        {
          ref: triggerRef,
          type: "button",
          onClick: () => setIsOpen((o) => !o),
          "aria-expanded": isOpen,
          "aria-haspopup": "listbox",
          "aria-controls": isOpen ? listboxId : void 0,
          className: cn(
            "flex items-center gap-2 px-3 py-2 bg-card border border-border rounded-xl text-left group transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) w-full shadow-sm hover:shadow-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            isOpen ? "border-ring/60 ring-2 ring-ring/25" : "border-border hover:border-ring"
          ),
          children: [
            selected ? /* @__PURE__ */ jsxs(Fragment, { children: [
              selected.icon,
              /* @__PURE__ */ jsx("span", { className: "flex-1 truncate text-sm font-medium", children: selected.label })
            ] }) : /* @__PURE__ */ jsx("span", { className: "flex-1 text-sm text-muted-foreground", children: L.placeholder }),
            /* @__PURE__ */ jsx(ChevronDown, { size: 14, className: cn("text-muted-foreground transition-transform shrink-0", isOpen && "rotate-180") })
          ]
        }
      )
    }
  );
}
var model_select_default = ModelSelect;

export { ModelSelect, model_select_default as default };
//# sourceMappingURL=model-select.js.map
//# sourceMappingURL=model-select.js.map