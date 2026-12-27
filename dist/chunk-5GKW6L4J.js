"use client";
import { useRef, useLayoutEffect } from 'react';

// src/lib/use-sliding-pill.ts
var pills = /* @__PURE__ */ new WeakMap();
var observer;
var observerType;
function placeAll(entries) {
  const jobs = entries.flatMap((entry) => Array.from(pills.get(entry.target) ?? [], (pill) => ({ pill, box: pill.read() })));
  jobs.forEach(({ pill, box }) => pill.write(box, false));
}
function watchSize(element, pill) {
  if (observerType !== ResizeObserver) {
    observerType = ResizeObserver;
    observer = new ResizeObserver(placeAll);
  }
  let set = pills.get(element);
  if (!set) pills.set(element, set = /* @__PURE__ */ new Set());
  set.add(pill);
  const seen = observer;
  seen.observe(element);
  return () => {
    set.delete(pill);
    if (!set.size) {
      pills.delete(element);
      seen.unobserve(element);
    }
  };
}
var arming = [];
function arm(pill) {
  if (!arming.length) {
    requestAnimationFrame(() => {
      const all = arming;
      arming = [];
      void all[0].offsetWidth;
      all.forEach((el) => {
        el.dataset.ready = "true";
      });
    });
  }
  arming.push(pill);
}
function useSlidingPill(selector, deps, watch) {
  const containerRef = useRef(null);
  const pillRef = useRef(null);
  const held = useRef(null);
  useLayoutEffect(() => {
    const container = containerRef.current;
    const pill = pillRef.current;
    const was = held.current;
    if (was && was.container === container && was.pill === pill && was.selector === selector) return was.move();
    was?.stop();
    held.current = null;
    if (!container || !pill) return;
    let placed = false;
    const read = () => {
      const el = container.querySelector(selector);
      return el ? { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight } : null;
    };
    const write = (box, animate) => {
      if (!box) {
        pill.style.setProperty("--pill-o", "0");
        return;
      }
      const instant = !animate || !placed;
      if (instant) pill.dataset.ready = "false";
      pill.style.setProperty("--pill-x", `${box.x}px`);
      pill.style.setProperty("--pill-y", `${box.y}px`);
      pill.style.setProperty("--pill-w", `${box.w}px`);
      pill.style.setProperty("--pill-h", `${box.h}px`);
      pill.style.setProperty("--pill-o", "1");
      if (instant) arm(pill);
      placed = true;
    };
    const move = () => write(read(), true);
    const mo = watch ? new MutationObserver(move) : null;
    mo?.observe(container, { attributes: true, attributeFilter: [watch], subtree: true, childList: true });
    let folding = 0;
    const follow = () => {
      write(read(), false);
      folding = folding > 0 ? folding - 1 : 0;
      if (folding) requestAnimationFrame(follow);
    };
    const fold = (event) => {
      if (event.propertyName !== "grid-template-rows") return;
      const running = folding > 0;
      folding = 20;
      if (!running) requestAnimationFrame(follow);
    };
    container.addEventListener("transitionrun", fold);
    const unwatch = typeof ResizeObserver !== "undefined" ? watchSize(container, { read, write }) : (move(), null);
    held.current = { container, pill, selector, move, stop: () => {
      mo?.disconnect();
      unwatch?.();
      container.removeEventListener("transitionrun", fold);
      folding = 0;
    } };
  }, [selector, ...deps]);
  useLayoutEffect(() => () => {
    held.current?.stop();
    held.current = null;
  }, []);
  return { containerRef, pillRef };
}

export { useSlidingPill };
//# sourceMappingURL=chunk-5GKW6L4J.js.map
//# sourceMappingURL=chunk-5GKW6L4J.js.map