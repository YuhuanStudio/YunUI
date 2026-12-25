"use client";
import { Picker } from './chunk-SIABCWBG.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useMemo } from 'react';
import { jsx } from 'react/jsx-runtime';

var DEFAULT_LABELS = {
  placeholder: "Select a model",
  search: "Search models\u2026",
  clearSearch: "Clear",
  clearFilters: "Clear filters",
  all: "Providers",
  filters: "Filters",
  pinned: "Pinned",
  noResults: "No models found",
  pin: "Pin",
  unpin: "Unpin"
};
function toPickerOptions(options) {
  return options.map((o) => ({
    value: o.id,
    label: o.label,
    description: o.detail,
    icon: o.icon,
    marks: o.badges,
    meta: o.meta,
    group: o.group,
    groupLabel: o.groupLabel,
    groupIcon: o.groupIcon,
    searchText: o.searchText,
    disabled: o.disabled
  }));
}
function toPickerFilters(filters, options) {
  if (!filters) return void 0;
  const byId = new Map(options.map((o) => [o.id, o]));
  return filters.map((f) => ({ key: f.key, title: f.title, node: f.node, match: (o) => f.match(byId.get(o.value)) }));
}
function ModelSelect({ options, value, onChange, className, labels, filters, renderFooter, renderHeader, filterResetKey, ...rest }) {
  const L = mergeLabels(DEFAULT_LABELS, labels);
  const pickerOptions = useMemo(() => toPickerOptions(options), [options]);
  const pickerFilters = useMemo(() => toPickerFilters(filters, options), [filters, options]);
  return /* @__PURE__ */ jsx(
    Picker,
    {
      ...rest,
      options: pickerOptions,
      value,
      onChange,
      searchable: true,
      filters: pickerFilters,
      header: renderHeader?.(),
      footer: renderFooter,
      resetKey: filterResetKey,
      labels: { ...L, groups: L.all },
      className: cn("w-64", className),
      dataYunui: "model-select-panel"
    }
  );
}
var model_select_default = ModelSelect;

export { ModelSelect, model_select_default, toPickerFilters, toPickerOptions };
//# sourceMappingURL=chunk-LZT44X23.js.map
//# sourceMappingURL=chunk-LZT44X23.js.map