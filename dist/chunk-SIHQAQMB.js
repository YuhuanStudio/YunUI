"use client";
import { isComposingKey } from './chunk-YDO5NCZ7.js';
import { useRef, useEffect } from 'react';

var scrimClass = "bg-black/40";
var headerClass = "flex shrink-0 items-start gap-2 px-5 pb-1 pt-4";
var titleClass = "m-0 min-w-0 [overflow-wrap:anywhere] text-base font-semibold leading-7";
var subtitleClass = "m-0 min-w-0 [overflow-wrap:anywhere] text-ui leading-5 text-muted-foreground";
var underTitleClass = (on) => on ? "yunui-under-fade" : "";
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
    const opener = document.activeElement;
    const onKey = (event) => {
      if (event.key !== "Escape" || isComposingKey(event) || layers[layers.length - 1] !== layer) return;
      const from = event.composedPath()[0] ?? event.target;
      const target = from instanceof Element ? from : null;
      if (target && target !== document.body && target !== document.documentElement) {
        if (panel.current && !panel.current.contains(target) && target !== opener) return;
        const popup = target !== opener && target.closest('[aria-haspopup][aria-expanded="true"], [role="combobox"][aria-expanded="true"], [role="menu"]');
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

export { bodyTopClass, footerClass, headerClass, scrimClass, subtitleClass, titleClass, underTitleClass, useLayerEscape };
//# sourceMappingURL=chunk-SIHQAQMB.js.map
//# sourceMappingURL=chunk-SIHQAQMB.js.map