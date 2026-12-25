"use client";
import { Picker } from './chunk-R3E3YOJ2.js';
import { useYunUI } from './chunk-6ZJVHERB.js';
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
//# sourceMappingURL=chunk-JNKG7KWW.js.map
//# sourceMappingURL=chunk-JNKG7KWW.js.map