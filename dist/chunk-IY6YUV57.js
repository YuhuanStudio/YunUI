"use client";
import { useIsomorphicLayoutEffect, prefersReducedMotion } from './chunk-BOTAN3QO.js';
import { useRef } from 'react';

var EDGE = 24;
function useTabRow(ref, items, active, deps = []) {
  const held = useRef(null);
  useIsomorphicLayoutEffect(() => {
    const row = ref.current;
    if (held.current?.row === row) return held.current?.check();
    held.current?.stop();
    held.current = null;
    if (!row) return;
    let shown = null;
    let moved = false;
    let client = 0, full = 0;
    const edges = () => {
      const all = row.querySelectorAll(items);
      const box = row.getBoundingClientRect();
      let left = false, right = false;
      for (const tab of [all[0], all[all.length - 1]]) {
        if (!tab) continue;
        const at = tab.getBoundingClientRect();
        left ||= at.left < box.left - 1;
        right ||= at.right > box.right + 1;
      }
      row.toggleAttribute("data-tabs-cut-left", left);
      row.toggleAttribute("data-tabs-cut-right", right);
    };
    const reveal = (tab, smooth) => {
      if (row.scrollWidth <= row.clientWidth) return;
      const box = row.getBoundingClientRect();
      const at = tab.getBoundingClientRect();
      const all = row.querySelectorAll(items);
      const end = tab === all[0] || tab === all[all.length - 1] ? 0 : EDGE;
      if (at.left >= box.left + end - 1 && at.right <= box.right - end + 1) return;
      const by = at.left + at.width / 2 - (box.left + box.width / 2);
      row.scrollBy?.({ left: by, behavior: smooth && !prefersReducedMotion() ? "smooth" : "auto" });
    };
    const check = () => {
      const tab = row.querySelector(active);
      if (tab && tab !== shown) {
        reveal(tab, shown !== null);
        shown = tab;
        moved = false;
      }
      edges();
    };
    const fit = () => {
      const tab = row.querySelector(active);
      const changed = row.clientWidth !== client || Math.abs(row.scrollWidth - full) > 8;
      client = row.clientWidth;
      full = row.scrollWidth;
      if (tab && changed && !moved) reveal(tab, false);
      shown = tab;
      edges();
    };
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(fit);
    const watch = () => {
      resize?.observe(row);
      row.querySelectorAll(items).forEach((tab) => resize?.observe(tab));
    };
    watch();
    const mutations = typeof MutationObserver === "undefined" ? null : new MutationObserver((records) => {
      if (records.some((record) => record.type === "childList")) watch();
      check();
    });
    mutations?.observe(row, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-state", "aria-current"] });
    const touched = () => {
      moved = true;
    };
    row.addEventListener("scroll", edges, { passive: true });
    row.addEventListener("wheel", touched, { passive: true });
    row.addEventListener("touchstart", touched, { passive: true });
    held.current = {
      row,
      check,
      stop: () => {
        resize?.disconnect();
        mutations?.disconnect();
        row.removeEventListener("scroll", edges);
        row.removeEventListener("wheel", touched);
        row.removeEventListener("touchstart", touched);
      }
    };
    if (!resize) check();
  }, deps);
  useIsomorphicLayoutEffect(() => () => {
    held.current?.stop();
    held.current = null;
  }, []);
}

export { useTabRow };
//# sourceMappingURL=chunk-IY6YUV57.js.map
//# sourceMappingURL=chunk-IY6YUV57.js.map