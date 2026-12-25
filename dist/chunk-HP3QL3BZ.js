"use client";
import { isComposingKey } from './chunk-YDO5NCZ7.js';
import { useRef, useEffect } from 'react';

var scrimClass = "bg-black/40";
var headerClass = "flex shrink-0 items-start gap-2 px-5 pb-1 pt-4";
var titleClass = "m-0 break-words text-base font-semibold leading-7";
var subtitleClass = "m-0 break-words text-ui leading-5 text-muted-foreground";
var headerLineClass = (on) => on ? "border-b border-hairline" : "border-b border-transparent";
var bodyTopClass = (described) => described ? "pt-2" : "pt-1";
var footerClass = "flex shrink-0 flex-wrap items-center justify-end gap-2 px-5 pb-5";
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
      const from = event.composedPath()[0] ?? event.target;
      const target = from instanceof Element ? from : null;
      if (target && target !== document.body && target !== document.documentElement) {
        if (panel.current && !panel.current.contains(target)) return;
        const popup = target.closest('[aria-haspopup][aria-expanded="true"], [role="combobox"][aria-expanded="true"], [role="menu"]');
        if (popup && !popup.hasAttribute("data-layer-field")) return;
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

export { bodyTopClass, footerClass, headerClass, headerLineClass, scrimClass, subtitleClass, titleClass, useLayerEscape };
//# sourceMappingURL=chunk-HP3QL3BZ.js.map
//# sourceMappingURL=chunk-HP3QL3BZ.js.map