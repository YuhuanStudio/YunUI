"use client";
import { useRef, useState, useEffect, useLayoutEffect, useCallback } from 'react';
import { jsx } from 'react/jsx-runtime';

// src/lib/windowed-rows.tsx
var WINDOW_FROM = 100;
var WINDOW_BLOCK = 30;
var ROW_ESTIMATE = 56;
var MARGIN = "600px 0px";
function canWindow(count) {
  return count >= WINDOW_FROM && typeof IntersectionObserver !== "undefined";
}
function toBlocks(rows) {
  const blocks = [];
  for (let i = 0; i < rows.length; i += WINDOW_BLOCK) blocks.push(rows.slice(i, i + WINDOW_BLOCK));
  return blocks;
}
function RowBlock({
  listRef,
  count,
  keep,
  onShown,
  children,
  as = "div",
  estimate = ROW_ESTIMATE,
  startShown = false,
  columns,
  className
}) {
  const ref = useRef(null);
  const height = useRef(count * estimate);
  const [near, setNear] = useState(startShown);
  const shown = near || keep;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") return setNear(true);
    const observer = new IntersectionObserver(
      (entries) => {
        const isNear = entries[entries.length - 1].isIntersecting;
        if (!isNear) {
          if (el.contains(document.activeElement)) return;
          if (el.childElementCount) height.current = el.offsetHeight;
        }
        setNear(isNear);
      },
      { root: listRef.current, rootMargin: MARGIN }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [listRef]);
  useLayoutEffect(() => {
    const el = ref.current;
    const list = listRef.current;
    if (!shown || !el || !list) return;
    const delta = el.offsetHeight - height.current;
    height.current = el.offsetHeight;
    if (delta && el.getBoundingClientRect().bottom - delta <= list.getBoundingClientRect().top) list.scrollTop += delta;
  }, [shown, listRef]);
  const report = useRef(onShown);
  useEffect(() => {
    report.current = onShown;
  });
  useEffect(() => {
    report.current(shown);
    return () => report.current(false);
  }, [shown]);
  if (as === "tbody") {
    return /* @__PURE__ */ jsx("tbody", { ref, className, children: shown ? children() : /* @__PURE__ */ jsx("tr", { "aria-hidden": "true", className: "yunui-row-spacer", children: /* @__PURE__ */ jsx("td", { colSpan: columns, style: { height: height.current, padding: 0, border: 0 } }) }) });
  }
  return /* @__PURE__ */ jsx("div", { ref, role: "presentation", className, style: shown ? void 0 : { height: height.current }, children: shown && children() });
}
function useShownBlocks() {
  const [keys, setKeys] = useState(() => /* @__PURE__ */ new Set());
  const set = useCallback((key, shown) => {
    setKeys((current) => {
      if (current.has(key) === shown) return current;
      const next = new Set(current);
      if (shown) next.add(key);
      else next.delete(key);
      return next;
    });
  }, []);
  return [keys, set];
}

export { RowBlock, WINDOW_BLOCK, WINDOW_FROM, canWindow, toBlocks, useShownBlocks };
//# sourceMappingURL=chunk-N7EHUB5B.js.map
//# sourceMappingURL=chunk-N7EHUB5B.js.map