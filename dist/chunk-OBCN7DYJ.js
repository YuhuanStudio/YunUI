"use client";
import { TextAction } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { useRef, useState, useCallback, useEffect } from 'react';
import { ArrowDown } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function useSkipFarRows(scroller) {
  const state = useRef({ seen: /* @__PURE__ */ new WeakSet(), fresh: [], frame: 0, count: 0 });
  const rows = useRef(null);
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
      now.fresh.push(row);
    }
    now.frame ||= requestAnimationFrame(() => {
      now.frame = requestAnimationFrame(() => {
        now.frame = 0;
        for (const row of now.fresh.splice(0)) row.style.contentVisibility = "auto";
      });
    });
  });
  useEffect(() => () => {
    cancelAnimationFrame(state.current.frame);
    state.current.frame = 0;
  }, []);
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
  useSkipFarRows(scrollRef);
  const atBottom = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return true;
    return el.scrollHeight - el.scrollTop - el.clientHeight <= stickThreshold;
  }, [stickThreshold]);
  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const movedUp = el.scrollTop < lastTopRef.current - 2;
    lastTopRef.current = el.scrollTop;
    if (movedUp || !stickRef.current) stickRef.current = atBottom();
    setAway((prev) => prev === !stickRef.current ? prev : !stickRef.current);
  }, [atBottom]);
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
  }, [autoScroll, hasChildren, follow]);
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
//# sourceMappingURL=chunk-OBCN7DYJ.js.map
//# sourceMappingURL=chunk-OBCN7DYJ.js.map