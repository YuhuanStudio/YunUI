"use client";
import { useIsomorphicLayoutEffect } from './chunk-BOTAN3QO.js';
import * as React from 'react';

var FieldContext = /* @__PURE__ */ React.createContext(null);
function useFieldControl({ id, "aria-describedby": describedBy, value, defaultValue, maxLength } = {}) {
  const field = React.useContext(FieldContext);
  const own = React.useId();
  const controlId = id ?? field?.id ?? own;
  useIsomorphicLayoutEffect(() => {
    if (field && id && id !== field.id) field.adopt(id);
  }, [field, id]);
  const text = value ?? defaultValue;
  const length = typeof text === "string" ? text.length : typeof value === "string" || typeof defaultValue === "string" ? 0 : void 0;
  const report = field?.report;
  useIsomorphicLayoutEffect(() => {
    if (length !== void 0 || maxLength !== void 0) report?.(length ?? 0, maxLength);
  }, [report, value === void 0 ? void 0 : length, maxLength]);
  return {
    field,
    id: controlId,
    describedBy: [describedBy, field?.describedBy].filter(Boolean).join(" ") || void 0
  };
}

export { FieldContext, useFieldControl };
//# sourceMappingURL=chunk-SDCOK5RI.js.map
//# sourceMappingURL=chunk-SDCOK5RI.js.map