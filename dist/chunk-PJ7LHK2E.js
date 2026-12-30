"use client";
import { toPickerOptions, toPickerFilters } from './chunk-6TQTOFGU.js';
import { Picker } from './chunk-4TJBCEVC.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useMemo } from 'react';
import { jsx } from 'react/jsx-runtime';

var DEFAULT_LABELS = {
  placeholder: "Select models",
  search: "Search models\u2026",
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
  clearAll: "Clear all"
};
function ModelMultiSelect({ options, className, labels, filters, renderFooter, renderHeader, ...rest }) {
  const L = mergeLabels(DEFAULT_LABELS, labels);
  const pickerOptions = useMemo(() => toPickerOptions(options), [options]);
  const pickerFilters = useMemo(() => toPickerFilters(filters, options), [filters, options]);
  return /* @__PURE__ */ jsx(
    Picker,
    {
      ...rest,
      multiple: true,
      options: pickerOptions,
      searchable: true,
      filters: pickerFilters,
      header: renderHeader?.(),
      footer: renderFooter,
      labels: { ...L, groups: L.all },
      className: cn("w-64", className),
      dataYunui: "model-multi-select-panel"
    }
  );
}
var model_multi_select_default = ModelMultiSelect;

export { ModelMultiSelect, model_multi_select_default };
//# sourceMappingURL=chunk-PJ7LHK2E.js.map
//# sourceMappingURL=chunk-PJ7LHK2E.js.map