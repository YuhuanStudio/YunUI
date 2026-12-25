"use client";
import { useYunUI } from './chunk-PQGWA4C6.js';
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
//# sourceMappingURL=chunk-E5RZNAEW.js.map
//# sourceMappingURL=chunk-E5RZNAEW.js.map