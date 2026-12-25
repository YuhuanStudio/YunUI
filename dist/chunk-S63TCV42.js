"use client";
import { rovingIndex } from './chunk-BEGIP3PN.js';
import { useDismissOnOutside, useLayerEscape } from './chunk-GTIIT3UE.js';
import { useState, useRef, useMemo, useEffect } from 'react';

function useMenu() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const insideRefs = useMemo(() => [panelRef], []);
  const close = () => {
    triggerRef.current?.focus();
    setOpen(false);
  };
  useDismissOnOutside(open, () => setOpen(false), rootRef, { escape: false, extraRefs: insideRefs });
  useLayerEscape(open, close);
  useEffect(() => {
    if (!open) return;
    const items = () => Array.from(panelRef.current?.querySelectorAll('[role^="menuitem"]:not([aria-disabled="true"]), button:not(:disabled)') ?? []);
    const frame = requestAnimationFrame(() => {
      const all = items();
      (all.find((el) => el.matches('[aria-checked="true"], [aria-pressed="true"]')) ?? all[0])?.focus();
    });
    const onKey = (event) => {
      if (event.key === "Tab") return close();
      const all = items();
      const to = all.length ? rovingIndex(event.key, all.indexOf(document.activeElement), all.length, "vertical") : null;
      if (to === null) return;
      event.preventDefault();
      event.stopPropagation();
      all[to]?.focus();
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open]);
  return { open, setOpen, close, rootRef, triggerRef, panelRef };
}

export { useMenu };
//# sourceMappingURL=chunk-S63TCV42.js.map
//# sourceMappingURL=chunk-S63TCV42.js.map