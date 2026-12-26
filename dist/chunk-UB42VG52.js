"use client";
import { mirrorKey } from './chunk-7NZQUPSB.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { useClientWidth, useOffScreen } from './chunk-Z4DBE56H.js';
import { IconAction } from './chunk-7Q3SMPFW.js';
import { useIsomorphicLayoutEffect, prefersReducedMotion } from './chunk-BOTAN3QO.js';
import { cn } from './chunk-B6TUHL4I.js';
import { Children, useState, useRef, useEffect } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var LABELS = {
  previous: "Previous",
  next: "Next",
  position: (page, count) => `${page} of ${count}`,
  pause: "Stop rotating",
  play: "Start rotating",
  carousel: "carousel",
  slide: "slide"
};
var INPUTS = "input, textarea, select, [contenteditable]:not([contenteditable=false]), [role=slider], [role=tab], [role=radio], [role=grid], [role=application], [data-pager-keys=none]";
function Pager({ children, title, ariaLabel, page, defaultPage = 0, onPageChange, loop = false, autoPlay, labels, className, onKeyDown, ...props }) {
  const text = mergeLabels(LABELS, labels);
  const pages = Children.toArray(children);
  const count = pages.length;
  const [own, setOwn] = useState(defaultPage);
  const at = Math.max(0, Math.min(count - 1, page ?? own));
  const strip = useRef(null);
  const width = useClientWidth(strip);
  const seen = useRef(/* @__PURE__ */ new Set());
  for (const near of [at - 1, at, at + 1]) seen.current.add(near);
  const heading = useRef(null);
  const placed = useRef(null);
  const go = (next) => {
    if (next === at || next < 0 || next >= count) return;
    if (page === void 0) setOwn(next);
    onPageChange?.(next);
  };
  const step = (by) => go(loop || autoPlay ? (at + by + count) % count : at + by);
  useIsomorphicLayoutEffect(() => {
    const el = strip.current;
    if (!el) return;
    const before = placed.current;
    placed.current = { at, width: el.clientWidth };
    const left = at * el.clientWidth * (getComputedStyle(el).direction === "rtl" ? -1 : 1);
    if (Math.abs(el.scrollLeft - left) < 2) return;
    const smooth = before !== null && before.width === el.clientWidth && Math.abs(before.at - at) === 1 && !prefersReducedMotion();
    heading.current = smooth ? at : null;
    if (el.scrollTo) el.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
    else el.scrollLeft = left;
  }, [at, width, count]);
  const onScroll = () => {
    const el = strip.current;
    if (!el || !el.clientWidth) return;
    const exact = Math.abs(el.scrollLeft) / el.clientWidth;
    const near = Math.round(exact);
    if (heading.current !== null) {
      if (Math.abs(exact - heading.current) < 0.01) heading.current = null;
      return;
    }
    if (Math.abs(exact - near) < 0.05) go(near);
  };
  const byHand = () => {
    heading.current = null;
  };
  const onKey = (event) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.target.closest(INPUTS)) return;
    const key = mirrorKey(event.key, getComputedStyle(event.currentTarget).direction);
    if (key === "ArrowLeft") step(-1);
    else if (key === "ArrowRight") step(1);
    else if (key === "Home") go(0);
    else if (key === "End") go(count - 1);
    else return;
    event.preventDefault();
  };
  const root = useRef(null);
  const [stopped, setStopped] = useState(false);
  const [held, setHeld] = useState({ pointer: false, focus: false });
  const rotates = Boolean(autoPlay) && count > 1;
  const away = useOffScreen(root, rotates);
  const running = rotates && !stopped && !held.pointer && !held.focus && !away;
  const turn = useRef(step);
  turn.current = step;
  useEffect(() => {
    if (!running || prefersReducedMotion()) return;
    const timer = setInterval(() => {
      if (!document.hidden) turn.current(1);
    }, autoPlay);
    return () => clearInterval(timer);
  }, [running, autoPlay, at]);
  const looping = loop || rotates;
  const arrow = (by) => {
    const off = !looping && (by < 0 ? at === 0 : at === count - 1);
    return (
      // aria-disabled, not disabled: a button that stops being one under the finger must not drop the focus
      /* @__PURE__ */ jsx(IconAction, { size: "md", label: by < 0 ? text.previous : text.next, "aria-disabled": off || void 0, className: cn("hit-area rtl:-scale-x-100", off && "opacity-40 hover:bg-transparent hover:text-muted-foreground"), onClick: () => step(by), children: by < 0 ? /* @__PURE__ */ jsx(ChevronLeft, { "aria-hidden": true }) : /* @__PURE__ */ jsx(ChevronRight, { "aria-hidden": true }) })
    );
  };
  return /* @__PURE__ */ jsxs(
    "section",
    {
      ref: root,
      "aria-roledescription": text.carousel,
      "aria-label": ariaLabel ?? (typeof title === "string" ? title : text.carousel),
      className: cn("flex min-w-0 flex-col gap-2", className),
      ...props,
      onKeyDown: onKey,
      onPointerEnter: (event) => {
        props.onPointerEnter?.(event);
        if (event.pointerType !== "touch") setHeld((h) => ({ ...h, pointer: true }));
      },
      onPointerLeave: (event) => {
        props.onPointerLeave?.(event);
        setHeld((h) => ({ ...h, pointer: false }));
      },
      onFocus: (event) => {
        props.onFocus?.(event);
        setHeld((h) => h.focus ? h : { ...h, focus: true });
      },
      onBlur: (event) => {
        props.onBlur?.(event);
        if (!event.currentTarget.contains(event.relatedTarget)) setHeld((h) => ({ ...h, focus: false }));
      },
      children: [
        /* @__PURE__ */ jsxs("div", { className: "flex min-h-7 items-center gap-2", children: [
          /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1 truncate text-sm font-semibold text-foreground", children: title }),
          count > 1 ? /* @__PURE__ */ jsxs("div", { className: "flex shrink-0 items-center gap-0.5", children: [
            rotates ? /* @__PURE__ */ jsx(IconAction, { size: "md", label: stopped ? text.play : text.pause, className: "hit-area", onClick: () => setStopped(!stopped), children: stopped ? /* @__PURE__ */ jsx(Play, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Pause, { "aria-hidden": true }) }) : null,
            arrow(-1),
            /* @__PURE__ */ jsx("span", { dir: "auto", "aria-live": running ? "off" : "polite", "aria-atomic": true, className: "min-w-[3.5rem] text-center text-xs tabular-nums text-muted-foreground", children: text.position(at + 1, count) }),
            arrow(1)
          ] }) : null
        ] }),
        /* @__PURE__ */ jsx(
          "div",
          {
            ref: strip,
            tabIndex: count > 1 ? 0 : void 0,
            onScroll,
            onPointerDown: byHand,
            onTouchStart: byHand,
            onWheel: byHand,
            className: "flex min-w-0 snap-x snap-mandatory items-stretch overflow-x-auto overscroll-x-contain rounded-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-ring-inset",
            children: pages.map((content, index) => /* @__PURE__ */ jsx(
              "div",
              {
                role: "group",
                "aria-roledescription": text.slide,
                "aria-label": text.position(index + 1, count),
                "aria-hidden": index !== at || void 0,
                inert: index !== at,
                className: "flex w-full min-w-0 shrink-0 snap-start snap-always flex-col",
                children: seen.current.has(index) ? content : null
              },
              index
            ))
          }
        )
      ]
    }
  );
}

export { Pager };
//# sourceMappingURL=chunk-UB42VG52.js.map
//# sourceMappingURL=chunk-UB42VG52.js.map