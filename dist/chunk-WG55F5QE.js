"use client";
import { TextAction } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { useRef, useState, useCallback, useEffect } from 'react';
import { ArrowDown } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var ROW_ESTIMATE = "auto 120px";
function useSkipFarRows(scroller) {
  const state = useRef({ near: /* @__PURE__ */ new Set(), seen: /* @__PURE__ */ new WeakSet(), fresh: [], frame: 0, count: 0 });
  const rows = useRef(null);
  const sort = useCallback(() => {
    const now = state.current;
    now.frame = 0;
    const root = scroller.current, all = rows.current;
    if (!root || !all) return;
    const view = root.getBoundingClientRect();
    const from = view.top - view.height, to = view.bottom + view.height;
    let low = 0, high = all.length;
    while (low < high) {
      const middle = low + high >> 1;
      if (all[middle].getBoundingClientRect().bottom < from) low = middle + 1;
      else high = middle;
    }
    const near = /* @__PURE__ */ new Set();
    for (let i = low; i < all.length && all[i].getBoundingClientRect().top <= to; i++) near.add(all[i]);
    for (const row of now.near) if (!near.has(row)) row.style.contentVisibility = "auto";
    for (const row of near) if (row.style.contentVisibility) row.style.contentVisibility = "";
    for (const row of now.fresh) if (!near.has(row)) row.style.contentVisibility = "auto";
    now.fresh = [];
    now.near = near;
  }, [scroller]);
  const schedule = useCallback(() => {
    const now = state.current;
    if (!now.frame) now.frame = requestAnimationFrame(() => {
      now.frame = requestAnimationFrame(sort);
    });
  }, [sort]);
  useEffect(() => {
    const root = scroller.current;
    if (!root || typeof CSS === "undefined" || !CSS.supports?.("content-visibility", "auto")) return;
    const all = rows.current ??= root.getElementsByClassName("yunui-chat-row");
    const now = state.current;
    const first = all[0], last = all[all.length - 1];
    if (all.length === now.count && (!first || now.seen.has(first)) && (!last || now.seen.has(last))) return;
    now.count = all.length;
    for (const row of all) {
      if (now.seen.has(row)) continue;
      now.seen.add(row);
      row.style.containIntrinsicSize = ROW_ESTIMATE;
      now.fresh.push(row);
    }
    schedule();
  });
  useEffect(() => () => {
    cancelAnimationFrame(state.current.frame);
    state.current.frame = 0;
  }, []);
  return schedule;
}
function ChatMessageList({
  children,
  empty,
  autoScroll = true,
  stickThreshold = 120,
  jumpToLatestLabel = "Jump to latest",
  className
}) {
  const scrollRef = useRef(null);
  const stickRef = useRef(true);
  const lastTopRef = useRef(0);
  const frameRef = useRef(0);
  const [away, setAway] = useState(false);
  const hasChildren = React.Children.count(children) > 0;
  const sortRows = useSkipFarRows(scrollRef);
  const atBottom = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return true;
    return el.scrollHeight - el.scrollTop - el.clientHeight <= stickThreshold;
  }, [stickThreshold]);
  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    sortRows();
    const movedUp = el.scrollTop < lastTopRef.current - 2;
    lastTopRef.current = el.scrollTop;
    if (movedUp || !stickRef.current) stickRef.current = atBottom();
    setAway((prev) => prev === !stickRef.current ? prev : !stickRef.current);
  }, [atBottom, sortRows]);
  const follow = useCallback(() => {
    const el = scrollRef.current;
    if (!el || frameRef.current) return;
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const step = () => {
      frameRef.current = 0;
      if (!stickRef.current) return;
      const target = el.scrollHeight - el.clientHeight;
      const dist = target - el.scrollTop;
      if (dist < 1) return;
      const next = reduce || dist < 2 ? target : el.scrollTop + Math.max(1, dist * 0.22);
      el.scrollTop = next;
      lastTopRef.current = el.scrollTop;
      if (next < target) frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);
  }, []);
  useEffect(() => {
    if (!autoScroll) return;
    const el = scrollRef.current;
    if (!el) return;
    if (stickRef.current) {
      el.scrollTop = el.scrollHeight;
      lastTopRef.current = el.scrollTop;
    }
    const observer = new ResizeObserver(() => {
      sortRows();
      if (stickRef.current) follow();
    });
    observer.observe(el);
    const inner = el.firstElementChild;
    if (inner) observer.observe(inner);
    return () => {
      observer.disconnect();
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    };
  }, [autoScroll, hasChildren, follow, sortRows]);
  const jumpToLatest = (event) => {
    const el = scrollRef.current;
    if (!el) return;
    if (document.activeElement === event.currentTarget) el.focus({ preventScroll: true });
    stickRef.current = true;
    setAway(false);
    follow();
  };
  return /* @__PURE__ */ jsxs("div", { className: "relative flex min-h-0 flex-1 flex-col", children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        ref: scrollRef,
        "data-scroll-container": "true",
        tabIndex: -1,
        onScroll: handleScroll,
        className: cn("relative flex-1 overflow-y-auto focus-ring-inset", className),
        children: hasChildren ? /* @__PURE__ */ jsx("div", { children }) : empty && /* @__PURE__ */ jsx("div", { className: "h-full flex items-center justify-center", children: empty })
      }
    ),
    autoScroll && hasChildren ? /* @__PURE__ */ jsxs(
      TextAction,
      {
        size: "md",
        onClick: jumpToLatest,
        tabIndex: away ? 0 : -1,
        "aria-hidden": !away,
        "data-yunui": "jump-to-latest",
        "data-visible": away,
        className: "absolute bottom-3 left-1/2 -translate-x-1/2 gap-1.5 rounded-full border border-border bg-popover px-3 text-foreground shadow-raised transition-[opacity,transform] duration-(--dur-spring) ease-(--ease-spring) [&_svg]:size-3.5 data-[visible=false]:pointer-events-none data-[visible=false]:translate-y-2 data-[visible=false]:opacity-0 motion-reduce:transition-none",
        children: [
          /* @__PURE__ */ jsx(ArrowDown, { "aria-hidden": true }),
          jumpToLatestLabel
        ]
      }
    ) : null
  ] });
}

export { ChatMessageList };
//# sourceMappingURL=chunk-WG55F5QE.js.map
//# sourceMappingURL=chunk-WG55F5QE.js.map