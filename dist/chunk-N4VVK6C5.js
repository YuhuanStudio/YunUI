"use client";
import { useYunUI } from './chunk-EEWQJM6B.js';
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
//# sourceMappingURL=chunk-N4VVK6C5.js.map
//# sourceMappingURL=chunk-N4VVK6C5.js.map