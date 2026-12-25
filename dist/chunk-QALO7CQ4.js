"use client";
import { useYunUI } from './chunk-6ZJVHERB.js';
import { useCallback } from 'react';

function useContentT() {
  const t = useYunUI().useT("content");
  return useCallback(
    (key, fallback, vars) => {
      try {
        const value = t(key, vars);
        if (!value || value === key || value.endsWith(`.${key}`)) return fallback;
        return value;
      } catch {
        return fallback;
      }
    },
    [t]
  );
}

export { useContentT };
//# sourceMappingURL=chunk-QALO7CQ4.js.map
//# sourceMappingURL=chunk-QALO7CQ4.js.map