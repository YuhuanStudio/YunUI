"use client";
import { ScrollFade } from './chunk-XTWS34KR.js';
import { useBodyScrollLock, useFocusTrap } from './chunk-LELREKYN.js';
import { cn } from './chunk-QPQLRDFA.js';
import { prefersReducedMotion, useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import { createContext, useState, useRef, useEffect, useLayoutEffect, useCallback, useContext } from 'react';
import { createPortal } from 'react-dom';
import { ChevronRight } from 'lucide-react';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

var PHONE_MAX = 639;
var GAP = 8;
var MARGIN = 12;
var DISMISS_PX = 64;
function around(el) {
  const { left, top, right, bottom } = el.getBoundingClientRect();
  return `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${left}px ${top}px, ${left}px ${bottom}px, ${right}px ${bottom}px, ${right}px ${top}px, ${left}px ${top}px)`;
}
function measure(anchor, width, flip, group) {
  if (!anchor || typeof window === "undefined") return null;
  const rect = anchor.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const phone = vw <= PHONE_MAX;
  const cardWidth = phone ? vw - MARGIN * 2 : Math.min(width, vw - MARGIN * 2);
  const left = phone ? MARGIN : Math.min(Math.max(MARGIN, rect.left), vw - cardWidth - MARGIN);
  const side = flip && vh - rect.bottom > rect.top ? "bottom" : "top";
  const edge = Math.max(MARGIN, (side === "top" ? vh - rect.top : rect.bottom) + GAP);
  const maxHeight = Math.max(160, Math.min(vh * 0.7, vh - edge - MARGIN));
  const originX = Math.min(Math.max(rect.left + rect.width / 2 - left, 0), cardWidth);
  return { phone, left, width: phone ? null : cardWidth, side, edge, maxHeight, originX, anchor, hole: phone && group ? around(group) : void 0 };
}
function samePlace(a, b) {
  if (!a || !b) return a === b;
  return a.anchor === b.anchor && JSON.stringify({ ...a, anchor: 0 }) === JSON.stringify({ ...b, anchor: 0 });
}
var ms = (value) => (parseFloat(value) || 0) * (value.trim().endsWith("ms") ? 1 : 1e3);
function transitionMs(el) {
  if (!el) return 0;
  const style = getComputedStyle(el);
  const delays = style.transitionDelay.split(",");
  return Math.max(0, ...style.transitionDuration.split(",").map((value, i) => ms(value) + ms(delays[i % delays.length] ?? "")));
}
function whenStill(elements, card, done) {
  let live = true;
  const finish = () => {
    if (!live) return;
    live = false;
    done();
  };
  const moving = elements.flatMap((el) => el?.getAnimations?.() ?? []).filter((each) => Number.isFinite(Number(each.effect?.getComputedTiming().endTime)));
  let wait = card?.getAnimations ? 0 : transitionMs(card);
  if (moving.length) {
    void Promise.allSettled(moving.map((each) => each.finished)).then(finish);
    wait = 100 + Math.max(...moving.map((each) => Number(each.effect.getComputedTiming().endTime) - Number(each.currentTime ?? 0)));
  }
  const timer = window.setTimeout(finish, wait);
  return () => {
    live = false;
    window.clearTimeout(timer);
  };
}
function shapeOf(el) {
  const rect = el.getBoundingClientRect();
  return { rect, radius: Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, rect.height / 2) };
}
function morphShape(box, frame, card, from, to, fade, open, ride = { x: 0, y: 0 }) {
  const surface = ({ rect, radius }) => ({
    top: `${rect.top - box.top}px`,
    left: `${rect.left - box.left}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    borderRadius: `${radius}px`
  });
  const clip = ({ rect, radius }, x = 0, y = 0) => `inset(${rect.top - box.top - y}px ${box.right + x - rect.right}px ${box.bottom + y - rect.bottom}px ${rect.left - box.left - x}px round ${radius}px)`;
  const token = getComputedStyle(card);
  const timing = {
    duration: open ? ms(token.getPropertyValue("--dur-slow")) || 280 : ms(token.getPropertyValue("--dur-base")) || 200,
    easing: token.getPropertyValue("--ease-standard").trim() || "cubic-bezier(0.2, 0, 0, 1)",
    fill: open ? "backwards" : "forwards"
  };
  const running = [...frame.getAnimations(), ...card.getAnimations()];
  frame.animate(
    [{ ...surface(from), opacity: fade.frame }, { opacity: 1, offset: open ? 0.25 : 0.85 }, { ...surface(to), opacity: open ? 1 : 0 }],
    timing
  );
  card.animate(
    [
      { clipPath: clip(from, ride.x, ride.y), translate: `${ride.x}px ${ride.y}px`, opacity: fade.card },
      { opacity: open ? 1 : 0, offset: open ? 0.7 : 0.9 },
      { clipPath: clip(to), translate: "0px 0px", opacity: open ? 1 : 0 }
    ],
    timing
  );
  running.forEach((each) => each.cancel());
}
function StatusIsland({ open, onClose, anchorRef, label, width = 360, motion = "scale", anchorGroupRef, children, className }) {
  const [mounted, setMounted] = useState(false);
  const [present, setPresent] = useState(open);
  const [shown, setShown] = useState(false);
  const [place, setPlace] = useState(null);
  const [drag, setDrag] = useState(0);
  const panelRef = useRef(null);
  const cardRef = useRef(null);
  const dragRef = useRef(null);
  const wasOpen = useRef(false);
  const frameRef = useRef(null);
  const morph = motion === "morph";
  const drawn = morph && typeof Element !== "undefined" && "animate" in Element.prototype && !prefersReducedMotion();
  const last = useRef(null);
  const moveFrom = useRef(null);
  const replace = useRef(() => {
  });
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);
  useLayoutEffect(() => {
    if (!open) return;
    const update = () => {
      if (last.current && last.current.anchor !== anchorRef.current && frameRef.current) moveFrom.current = shapeOf(frameRef.current);
      setPlace((before) => {
        const next = measure(anchorRef.current, width, morph, anchorGroupRef?.current);
        return samePlace(before, next) ? before : next;
      });
    };
    replace.current = update;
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
  }, [open, anchorRef, width, morph, anchorGroupRef]);
  useIsomorphicLayoutEffect(() => {
    if (morph && open && place && anchorRef.current && anchorRef.current !== place.anchor) replace.current();
  });
  useIsomorphicLayoutEffect(() => {
    const panel = panelRef.current;
    const frame = frameRef.current;
    const card = cardRef.current;
    if (!panel || !frame || !card || !place) {
      last.current = null;
      return;
    }
    const was = last.current;
    if (was && was.open === open && was.anchor === place.anchor) return;
    last.current = { open, anchor: place.anchor };
    const moved = !!was && was.anchor !== place.anchor;
    if (moved && open && !panel.contains(document.activeElement)) panel.focus({ preventScroll: true });
    if (!drawn) return;
    const running = frame.getAnimations().length > 0;
    const held = moveFrom.current ?? (running ? shapeOf(frame) : null);
    moveFrom.current = null;
    const fade = {
      frame: running ? Number(getComputedStyle(frame).opacity) : held || !open ? 1 : 0,
      // what the next trigger shows is new: it comes up from faint, not from a blank card
      card: moved ? 0.35 : running ? Number(getComputedStyle(card).opacity) : open ? 0 : 1
    };
    const whole = { rect: panel.getBoundingClientRect(), radius: shapeOf(card).radius };
    const capsule = () => shapeOf(place.anchor);
    const edge = place.side === "top" ? "bottom" : "top";
    const ride = moved && open && held ? { x: held.rect.left - whole.rect.left, y: held.rect[edge] - whole.rect[edge] } : void 0;
    morphShape(whole.rect, frame, card, held ?? (open ? capsule() : whole), open ? whole : capsule(), fade, open, ride);
  }, [open, place, present, mounted, drawn]);
  useEffect(() => {
    if (open) {
      setPresent(true);
      setDrag(0);
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      return () => cancelAnimationFrame(id);
    }
    setShown(false);
    if (!drawn) setDrag(0);
    return whenStill([panelRef.current, frameRef.current, cardRef.current], cardRef.current, () => setPresent(false));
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
      if (anchorRef.current?.contains(target) || anchorGroupRef?.current?.contains(target)) return;
      onClose();
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, [open, onClose, anchorRef, anchorGroupRef]);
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
    [place.side === "top" ? "bottom" : "top"]: place.edge,
    width: place.width ?? void 0,
    right: place.phone ? MARGIN : void 0,
    maxHeight: place.maxHeight,
    transformOrigin: `${place.originX}px ${place.side === "top" ? "100%" : "0"}`,
    zIndex: 60
  };
  const visible = shown && open;
  const inner = drag > 0 ? { transform: `translateY(${drag}px)`, transition: "none", opacity: Math.max(0.4, 1 - drag / 240) } : {};
  return createPortal(
    /* @__PURE__ */ jsxs(Fragment, { children: [
      place.phone && place.hole && /* @__PURE__ */ jsx("div", { "aria-hidden": true, "data-yunui": "status-island-guard", className: "fixed inset-0 touch-none", style: { zIndex: 59, clipPath: place.hole } }),
      place.phone && /* @__PURE__ */ jsx(
        "div",
        {
          "aria-hidden": true,
          "data-yunui": "status-island-scrim",
          className: cn(
            place.hole && "pointer-events-none",
            "fixed inset-0 touch-none bg-black/25 transition-opacity duration-(--dur-fast) ease-out motion-reduce:transition-none",
            visible ? "opacity-100" : "opacity-0"
          ),
          style: { zIndex: 59, opacity: visible ? Math.max(0.2, 1 - drag / 240) : 0 }
        }
      ),
      /* @__PURE__ */ jsxs(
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
          className: cn(
            "fixed touch-pan-y overscroll-contain outline-none",
            morph && !drawn && "transition-opacity duration-(--dur-fast) ease-out",
            morph && !drawn && (visible ? "opacity-100" : "opacity-0")
          ),
          style: morph ? { ...style, ...inner } : style,
          children: [
            morph && /* @__PURE__ */ jsx("div", { ref: frameRef, "aria-hidden": true, "data-yunui": "status-island-frame", className: "pointer-events-none absolute inset-0 rounded-2xl border border-border bg-popover shadow-raised" }),
            /* @__PURE__ */ jsxs(
              "div",
              {
                ref: cardRef,
                className: cn(
                  "flex flex-col overflow-hidden rounded-2xl border text-foreground",
                  morph ? "relative border-transparent" : "border-border bg-popover shadow-raised transition-[opacity,scale,transform] duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none",
                  !morph && (visible ? "scale-100 opacity-100" : "scale-95 opacity-0"),
                  className
                ),
                style: { ...morph ? null : inner, maxHeight: place.maxHeight },
                children: [
                  place.phone && /* @__PURE__ */ jsx("div", { "data-island-drag": true, className: "flex shrink-0 touch-none justify-center pb-0.5 pt-2", "aria-hidden": true, children: /* @__PURE__ */ jsx("span", { className: "h-1 w-9 rounded-full bg-border" }) }),
                  /* @__PURE__ */ jsx(ScrollFade, { className: "flex min-h-0 flex-1 flex-col gap-1 overscroll-contain p-2", children })
                ]
              }
            )
          ]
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
  return /* @__PURE__ */ jsxs("section", { className: cn("shrink-0 px-2 pb-1 pt-3 first:pt-2", className), "data-island-card": "", ...rest, children: [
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
      className: cn("shrink-0 pt-2 first:pt-0", className),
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
  return grouped ? row : /* @__PURE__ */ jsx("div", { className: "shrink-0 pt-2 first:pt-0", children: row });
}

export { StatusIsland, StatusIslandCard, StatusIslandHeader, StatusIslandMetric, StatusIslandNavGroup, StatusIslandNavRow };
//# sourceMappingURL=chunk-A5UX4NVE.js.map
//# sourceMappingURL=chunk-A5UX4NVE.js.map