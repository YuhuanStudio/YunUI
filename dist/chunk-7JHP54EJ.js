"use client";
import * as React from 'react';

// src/lib/lazy-overlay.tsx
var useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;
function useOpenState(prop, fallback, onChange) {
  const [own, setOwn] = React.useState(fallback ?? false);
  const open = prop ?? own;
  const latest = React.useRef({ open, prop, onChange });
  latest.current = { open, prop, onChange };
  const setOpen = React.useCallback((next) => {
    const now = latest.current;
    if (next === now.open) return;
    if (now.prop === void 0) {
      now.open = next;
      setOwn(next);
    }
    now.onChange?.(next);
  }, []);
  const toggle = React.useCallback(() => setOpen(!latest.current.open), [setOpen]);
  return [open, setOpen, toggle];
}
function useLatch(wanted, release = false) {
  const [latched, setLatched] = React.useState(wanted);
  if (wanted && !latched) setLatched(true);
  else if (release && !wanted && latched) setLatched(false);
  return wanted || latched && !release;
}
function ElementProxy({ element, ref }) {
  const [, again] = React.useReducer((n) => n + 1, 0);
  const retried = React.useRef(false);
  useIsomorphicLayoutEffect(() => {
    const node = element.current;
    if (!node) {
      if (!retried.current) {
        retried.current = true;
        again();
      }
      return;
    }
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  });
  return null;
}
function useKeptRef(kept, forwarded) {
  return React.useCallback(
    (node) => {
      kept.current = node;
      if (typeof forwarded !== "function") {
        if (forwarded) forwarded.current = node;
        return;
      }
      const cleanup = forwarded(node);
      return () => {
        kept.current = null;
        if (typeof cleanup === "function") cleanup();
        else forwarded(null);
      };
    },
    [kept, forwarded]
  );
}
function chain(theirs, ours) {
  return (event) => {
    theirs?.(event);
    if (!event.defaultPrevented) ours(event);
  };
}

export { ElementProxy, chain, useKeptRef, useLatch, useOpenState };
//# sourceMappingURL=chunk-7JHP54EJ.js.map
//# sourceMappingURL=chunk-7JHP54EJ.js.map