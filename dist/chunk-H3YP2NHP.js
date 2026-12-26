"use client";
import { ScrollFade } from './chunk-LEGVUI3J.js';
import { useBodyScrollLock, useFocusTrap } from './chunk-JNTOUJGJ.js';
import { cn } from './chunk-B6TUHL4I.js';
import { createContext, useState, useRef, useEffect, useLayoutEffect, useCallback, useContext } from 'react';
import { createPortal } from 'react-dom';
import { ChevronRight } from 'lucide-react';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

var PHONE_MAX = 639;
var GAP = 8;
var MARGIN = 12;
var DISMISS_PX = 64;
function measure(anchor, width) {
  if (!anchor || typeof window === "undefined") return null;
  const rect = anchor.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const phone = vw <= PHONE_MAX;
  const cardWidth = phone ? vw - MARGIN * 2 : Math.min(width, vw - MARGIN * 2);
  const left = phone ? MARGIN : Math.min(Math.max(MARGIN, rect.left), vw - cardWidth - MARGIN);
  const bottom = Math.max(MARGIN, vh - rect.top + GAP);
  const maxHeight = Math.max(160, Math.min(vh * 0.7, vh - bottom - MARGIN));
  const originX = Math.min(Math.max(rect.left + rect.width / 2 - left, 0), cardWidth);
  return { phone, left, width: phone ? null : cardWidth, bottom, maxHeight, originX };
}
function transitionMs(el) {
  if (!el) return 0;
  const all = getComputedStyle(el).transitionDuration.split(",").map((v) => parseFloat(v) * (v.trim().endsWith("ms") ? 1 : 1e3) || 0);
  return Math.max(0, ...all);
}
function StatusIsland({ open, onClose, anchorRef, label, width = 360, children, className }) {
  const [mounted, setMounted] = useState(false);
  const [present, setPresent] = useState(open);
  const [shown, setShown] = useState(false);
  const [place, setPlace] = useState(null);
  const [drag, setDrag] = useState(0);
  const panelRef = useRef(null);
  const cardRef = useRef(null);
  const dragRef = useRef(null);
  const wasOpen = useRef(false);
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);
  useLayoutEffect(() => {
    if (!open) return;
    const update = () => setPlace((before) => {
      const next = measure(anchorRef.current, width);
      return JSON.stringify(next) === JSON.stringify(before) ? before : next;
    });
    let frame = 0;
    const later = () => {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };
    update();
    window.addEventListener("resize", later);
    window.addEventListener("scroll", later, true);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("resize", later);
      window.removeEventListener("scroll", later, true);
    };
  }, [open, anchorRef, width]);
  useEffect(() => {
    if (open) {
      setPresent(true);
      const id2 = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      return () => cancelAnimationFrame(id2);
    }
    setShown(false);
    setDrag(0);
    const id = window.setTimeout(() => setPresent(false), transitionMs(cardRef.current));
    return () => window.clearTimeout(id);
  }, [open]);
  useEffect(() => {
    if (wasOpen.current && !open) anchorRef.current?.focus?.();
    wasOpen.current = open;
  }, [open, anchorRef]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  useBodyScrollLock(open && !!place?.phone, { pin: true });
  useEffect(() => {
    if (!open || !place?.phone) return;
    const onMove = (event) => {
      if (!event.cancelable) return;
      const target = event.composedPath()[0] ?? event.target;
      const inScroller = !!target && !!panelRef.current?.querySelector("[data-yunui=scroll-fade]")?.contains(target);
      if (dragRef.current || !inScroller) event.preventDefault();
    };
    document.addEventListener("touchmove", onMove, { passive: false, capture: true });
    return () => document.removeEventListener("touchmove", onMove, true);
  }, [open, place?.phone]);
  useFocusTrap(panelRef, open && mounted && present && place !== null);
  useEffect(() => {
    if (!open) return;
    const onDown = (event) => {
      const target = event.composedPath()[0] ?? event.target;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      onClose();
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, [open, onClose, anchorRef]);
  const down = useCallback((event) => {
    if (!event.target.closest("[data-island-drag]")) return;
    dragRef.current = { id: event.pointerId, y: event.clientY };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }, []);
  const move = useCallback((event) => {
    const d = dragRef.current;
    if (!d || d.id !== event.pointerId) return;
    setDrag(Math.max(0, event.clientY - d.y));
  }, []);
  const up = useCallback(
    (event) => {
      const d = dragRef.current;
      if (!d || d.id !== event.pointerId) return;
      dragRef.current = null;
      const dy = event.clientY - d.y;
      if (dy > DISMISS_PX) onClose();
      else setDrag(0);
    },
    [onClose]
  );
  if (!mounted || !present || !place) return null;
  const style = {
    left: place.left,
    bottom: place.bottom,
    width: place.width ?? void 0,
    right: place.phone ? MARGIN : void 0,
    maxHeight: place.maxHeight,
    transformOrigin: `${place.originX}px 100%`,
    zIndex: 60
  };
  const visible = shown && open;
  const inner = drag > 0 ? { transform: `translateY(${drag}px)`, transition: "none", opacity: Math.max(0.4, 1 - drag / 240) } : {};
  return createPortal(
    /* @__PURE__ */ jsxs(Fragment, { children: [
      place.phone && /* @__PURE__ */ jsx(
        "div",
        {
          "aria-hidden": true,
          "data-yunui": "status-island-scrim",
          className: cn(
            "fixed inset-0 touch-none bg-black/25 transition-opacity duration-(--dur-fast) ease-out motion-reduce:transition-none",
            visible ? "opacity-100" : "opacity-0"
          ),
          style: { zIndex: 59, opacity: visible ? Math.max(0.2, 1 - drag / 240) : 0 }
        }
      ),
      /* @__PURE__ */ jsx(
        "div",
        {
          ref: panelRef,
          role: "dialog",
          "aria-modal": "false",
          "aria-label": label,
          tabIndex: -1,
          "data-yunui": "status-island",
          "data-state": visible ? "open" : "closed",
          "data-placement": place.phone ? "phone" : "desktop",
          onPointerDown: down,
          onPointerMove: move,
          onPointerUp: up,
          onPointerCancel: up,
          className: "fixed touch-pan-y overscroll-contain outline-none",
          style,
          children: /* @__PURE__ */ jsxs(
            "div",
            {
              ref: cardRef,
              className: cn(
                "flex flex-col overflow-hidden rounded-2xl border border-border bg-popover text-foreground shadow-raised transition-[opacity,scale,transform] duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none",
                visible ? "scale-100 opacity-100" : "scale-95 opacity-0",
                className
              ),
              style: { ...inner, maxHeight: place.maxHeight },
              children: [
                place.phone && /* @__PURE__ */ jsx("div", { "data-island-drag": true, className: "flex shrink-0 touch-none justify-center pb-0.5 pt-2", "aria-hidden": true, children: /* @__PURE__ */ jsx("span", { className: "h-1 w-9 rounded-full bg-border" }) }),
                /* @__PURE__ */ jsx(ScrollFade, { className: "flex min-h-0 flex-1 flex-col gap-1 overscroll-contain p-2", children })
              ]
            }
          )
        }
      )
    ] }),
    document.body
  );
}
function StatusIslandHeader({ indicator, title, tag, subtitle, action, className }) {
  return /* @__PURE__ */ jsxs("div", { "data-island-drag": true, className: cn("flex touch-none items-center gap-3 px-2 py-1", className), children: [
    indicator != null && /* @__PURE__ */ jsx("span", { className: "inline-flex shrink-0 items-center", children: indicator }),
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-baseline gap-2", children: [
        /* @__PURE__ */ jsx("span", { className: "truncate text-sm font-semibold text-foreground", children: title }),
        tag != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-2xs text-muted-foreground", children: tag })
      ] }),
      subtitle != null && /* @__PURE__ */ jsx("div", { className: "truncate text-2xs tabular-nums text-muted-foreground", children: subtitle })
    ] }),
    action != null && /* @__PURE__ */ jsx("div", { className: "shrink-0", children: action })
  ] });
}
function StatusIslandCard({ title, note, children, className, ...rest }) {
  return /* @__PURE__ */ jsxs("section", { className: cn("shrink-0 border-t border-hairline px-2 pb-1 pt-2 first:border-t-0", className), "data-island-card": "", ...rest, children: [
    (title != null || note != null) && /* @__PURE__ */ jsxs("header", { className: "mb-1 flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ jsx("h3", { className: "m-0 text-2xs font-medium text-muted-foreground", children: title }),
      note != null && /* @__PURE__ */ jsx("span", { className: "truncate text-2xs tabular-nums text-muted-foreground", children: note })
    ] }),
    children
  ] });
}
function StatusIslandMetric({ label, value, unit, title, className }) {
  return /* @__PURE__ */ jsxs("div", { className: cn("flex items-baseline justify-between gap-3 py-0.5 text-ui", className), title, children: [
    /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: label }),
    /* @__PURE__ */ jsxs("span", { className: "tabular-nums text-foreground", children: [
      value,
      unit != null && /* @__PURE__ */ jsx("span", { "data-slot": "unit", className: "text-xs text-muted-foreground", children: unit })
    ] })
  ] });
}
var GroupContext = /* @__PURE__ */ createContext(false);
function StatusIslandNavGroup({ children, className }) {
  return /* @__PURE__ */ jsx(GroupContext.Provider, { value: true, children: /* @__PURE__ */ jsx(
    "div",
    {
      "data-island-group": "",
      className: cn("shrink-0 border-t border-hairline pt-1 first:border-t-0", className),
      children
    }
  ) });
}
function StatusIslandNavRow({ label, detail, href, onClick, className }) {
  const grouped = useContext(GroupContext);
  const body = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate text-ui font-medium text-foreground", children: label }),
    detail != null && /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate text-2xs tabular-nums text-muted-foreground", children: detail }),
    /* @__PURE__ */ jsx(ChevronRight, { "aria-hidden": true, size: 14, className: "ml-auto shrink-0 text-muted-foreground" })
  ] });
  const cls = cn(
    "flex min-h-8 w-full items-center gap-2 rounded-xl px-2 py-1 text-left no-underline transition-colors duration-(--dur-fast) ease-out hover:bg-hover active:bg-selected focus-ring-inset",
    className
  );
  const row = href != null ? /* @__PURE__ */ jsx("a", { href, className: cls, onClick, children: body }) : /* @__PURE__ */ jsx("button", { type: "button", className: cls, onClick, children: body });
  return grouped ? row : /* @__PURE__ */ jsx("div", { className: "shrink-0 border-t border-hairline pt-1 first:border-t-0", children: row });
}

export { StatusIsland, StatusIslandCard, StatusIslandHeader, StatusIslandMetric, StatusIslandNavGroup, StatusIslandNavRow };
//# sourceMappingURL=chunk-H3YP2NHP.js.map
//# sourceMappingURL=chunk-H3YP2NHP.js.map