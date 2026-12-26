"use client";
import { Picker } from './chunk-YYG52PAH.js';
import { useYunUI } from './chunk-R6A664MJ.js';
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
//# sourceMappingURL=chunk-NJ4L7KRX.js.map
//# sourceMappingURL=chunk-NJ4L7KRX.js.map