"use client";
import { isComposingKey } from './chunk-YDO5NCZ7.js';
import { useRef, useEffect } from 'react';

var scrimClass = "bg-black/40";
var headerClass = "flex min-h-12 shrink-0 items-center gap-3 px-5 py-2";
var titleClass = "m-0 text-sm font-semibold leading-5";
var subtitleClass = "m-0 text-xs leading-4 text-muted-foreground";
var headerLineClass = (on) => on ? "border-b border-hairline" : "border-b border-transparent";
var footerClass = "flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-hairline px-5 py-3";
var layers = [];
function useLayerEscape(open, onEscape, panel) {
  const handler = useRef(onEscape);
  handler.current = onEscape;
  useEffect(() => {
    if (!open) return;
    const layer = {};
    layers.push(layer);
    const onKey = (event) => {
      if (event.key !== "Escape" || isComposingKey(event) || layers[layers.length - 1] !== layer) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target && target !== document.body && target !== document.documentElement) {
        if (panel.current && !panel.current.contains(target)) return;
        if (target.closest('[aria-haspopup][aria-expanded="true"], [role="combobox"][aria-expanded="true"], [role="menu"]')) return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
      handler.current();
    };
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      layers.splice(layers.indexOf(layer), 1);
    };
  }, [open, panel]);
}

export { footerClass, headerClass, headerLineClass, scrimClass, subtitleClass, titleClass, useLayerEscape };
//# sourceMappingURL=chunk-PMNGKIPV.js.map
//# sourceMappingURL=chunk-PMNGKIPV.js.map