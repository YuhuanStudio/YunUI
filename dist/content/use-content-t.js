"use client";
import { useCallback } from 'react';
import { useYunUI } from '../adapters/context.js';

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
//# sourceMappingURL=use-content-t.js.map
//# sourceMappingURL=use-content-t.js.map