"use client";
import { Picker } from './chunk-L7WER2DL.js';
import { useYunUI } from './chunk-PQGWA4C6.js';
import { useMemo } from 'react';
import { jsx } from 'react/jsx-runtime';

function CustomSelect({ options, placeholder, searchable = false, ...rest }) {
  const t = useYunUI().useT("common.select");
  const labels = useMemo(() => ({
    placeholder: placeholder || t("placeholder"),
    search: t("search"),
    clearSearch: t("clearSearch"),
    noResults: t("noOptions")
  }), [placeholder, t]);
  return /* @__PURE__ */ jsx(Picker, { ...rest, options, searchable, panelWidth: "anchor", labels });
}

export { CustomSelect };
//# sourceMappingURL=chunk-53BA6PVZ.js.map
//# sourceMappingURL=chunk-53BA6PVZ.js.map