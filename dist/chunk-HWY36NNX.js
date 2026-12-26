"use client";
import { useIsomorphicLayoutEffect, prefersReducedMotion } from './chunk-LDSQY7D7.js';
import * as React from 'react';

function useReorder(options) {
  const latest = React.useRef(options);
  latest.current = options;
  const nodes = React.useRef(/* @__PURE__ */ new Map());
  const cache = React.useRef({ items: /* @__PURE__ */ new Map(), handles: /* @__PURE__ */ new Map() });
  const session = React.useRef(null);
  const landing = React.useRef(null);
  const live = React.useRef(null);
  const pending = React.useRef(null);
  const hintId = React.useId();
  const [, setDrops] = React.useState(0);
  const say = (kind, id, index) => {
    const { labels, ids, name } = latest.current;
    const words = labels?.[kind] ?? WORDS[kind];
    if (live.current) live.current.textContent = words(name?.(id) ?? "", index + 1, ids.length);
  };
  const end = (commit) => {
    const s = session.current;
    if (!s) return;
    session.current = null;
    s.stop();
    if (!s.lifted) return;
    const moved = commit && s.to !== s.from;
    const node = s.els[s.from];
    node.removeAttribute("data-reorder");
    if (!moved) {
      for (const el of s.els) el.style.transform = "";
      say("cancelled", s.id, s.from);
      const clear = () => {
        for (const el of s.els) if (!session.current) el.style.transition = el.style.zIndex = el.style.position = "";
      };
      if (prefersReducedMotion()) clear();
      else window.setTimeout(clear, GLIDE_MS);
      return;
    }
    const ids = s.ids.slice();
    ids.splice(s.from, 1);
    ids.splice(s.to, 0, s.id);
    landing.current = { id: s.id, top: node.getBoundingClientRect().top, handle: s.handle, focus: s.handle === document.activeElement };
    s.settle = () => {
      for (const el of s.els) el.style.transition = el.style.transform = el.style.zIndex = el.style.position = "";
    };
    pending.current = s;
    say("dropped", s.id, s.to);
    setDrops((n) => n + 1);
    latest.current.onReorder(ids, { id: s.id, from: s.from, to: s.to });
  };
  const endRef = React.useRef(end);
  endRef.current = end;
  const key = options.ids.join("\n");
  useIsomorphicLayoutEffect(() => {
    const s = session.current;
    if (s && s.key !== key) endRef.current(false);
  }, [key]);
  useIsomorphicLayoutEffect(() => {
    const s = pending.current;
    const land = landing.current;
    if (!s || !land) return;
    pending.current = landing.current = null;
    s.settle?.();
    const node = nodes.current.get(land.id);
    if (!node) return;
    if (land.focus && land.handle.isConnected && document.activeElement !== land.handle) land.handle.focus({ preventScroll: true });
    const from = land.top - node.getBoundingClientRect().top;
    if (from && !prefersReducedMotion()) node.animate?.([{ transform: `translateY(${from}px)` }, { transform: "none" }], { duration: GLIDE_MS, easing: "ease-out" });
  });
  React.useEffect(() => () => session.current?.stop(), []);
  const begin = (id, handle2) => {
    const { ids, disabled, canMove } = latest.current;
    const from = ids.indexOf(id);
    if (disabled || from < 0 || canMove?.(id) === false) return null;
    endRef.current(false);
    const els = ids.map((one) => nodes.current.get(one));
    if (els.some((el) => !el)) return null;
    let min = from;
    let max = from;
    while (min > 0 && canMove?.(ids[min - 1]) !== false) min--;
    while (max < ids.length - 1 && canMove?.(ids[max + 1]) !== false) max++;
    const s = { id, from, to: from, min, max, ids: ids.slice(), key: ids.join("\n"), els, handle: handle2, lifted: false, tops: [], heights: [], gap: 0, stop: () => {
    } };
    session.current = s;
    return s;
  };
  const lift = (s) => {
    for (const el of s.els) el.style.transform = el.style.transition = "";
    const rects = s.els.map((el) => el.getBoundingClientRect());
    s.tops = rects.map((r) => r.top);
    s.heights = rects.map((r) => r.height);
    const next = s.from + 1 < s.els.length ? s.from + 1 : s.from - 1;
    s.gap = next < 0 ? 0 : Math.max(0, next > s.from ? s.tops[next] - s.tops[s.from] - s.heights[s.from] : s.tops[s.from] - s.tops[next] - s.heights[next]);
    const glide = prefersReducedMotion() ? "" : `transform ${GLIDE_MS}ms ease-out`;
    s.els.forEach((el, i) => {
      if (i !== s.from) el.style.transition = glide;
    });
    const node = s.els[s.from];
    node.setAttribute("data-reorder", "active");
    node.style.position = "relative";
    node.style.zIndex = "1";
    s.lifted = true;
    say("pickedUp", s.id, s.from);
  };
  const place = (s, to) => {
    if (to === s.to) return;
    const shift = s.heights[s.from] + s.gap;
    const low = Math.min(s.to, to, s.from);
    const high = Math.max(s.to, to, s.from);
    for (let i = low; i <= high; i++) {
      if (i === s.from) continue;
      const by = i > s.from && i <= to ? -shift : i < s.from && i >= to ? shift : 0;
      s.els[i].style.transform = by ? `translateY(${by}px)` : "";
    }
    s.to = to;
    say("moved", s.id, to);
  };
  const rest = (s, to) => to > s.from ? s.tops[to] + s.heights[to] - s.tops[s.from] - s.heights[s.from] : s.tops[to] - s.tops[s.from];
  const startPointer = (id, event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    const handle2 = event.currentTarget;
    const s = begin(id, handle2);
    if (!s) return;
    event.preventDefault();
    const pointer = event.pointerId;
    const startY = event.clientY;
    let y = startY;
    let frame = 0;
    const scroller = scrollerOf(s.els[s.from]);
    const scrolled = () => {
      let sum = 0;
      for (let el = s.els[s.from].parentElement; el; el = el.parentElement) sum += el.scrollTop;
      return sum;
    };
    let start = 0;
    const follow = () => {
      const dy = Math.min(rest(s, s.max) + 12, Math.max(rest(s, s.min) - 12, y - startY + scrolled() - start));
      s.els[s.from].style.transform = `translateY(${dy}px)`;
      const top = s.tops[s.from] + dy;
      const bottom = top + s.heights[s.from];
      let to = s.from;
      while (to < s.max && bottom > s.tops[to + 1] + s.heights[to + 1] / 2) to++;
      while (to > s.min && top < s.tops[to - 1] + s.heights[to - 1] / 2) to--;
      place(s, to);
    };
    const autoScroll = () => {
      frame = 0;
      const page = scroller === document.scrollingElement;
      const box = page ? { top: 0, bottom: window.innerHeight } : scroller.getBoundingClientRect();
      const up2 = Math.max(box.top, 0) + EDGE - y;
      const down = y - (Math.min(box.bottom, window.innerHeight) - EDGE);
      const by = up2 > 0 ? -Math.ceil(Math.min(up2, EDGE) / 4) : down > 0 ? Math.ceil(Math.min(down, EDGE) / 4) : 0;
      if (!by) return;
      const was = scroller.scrollTop;
      scroller.scrollTop += by;
      if (scroller.scrollTop === was) return;
      follow();
      frame = requestAnimationFrame(autoScroll);
    };
    const move = (e) => {
      if (e.pointerId !== pointer) return;
      y = e.clientY;
      if (!s.lifted) {
        if (Math.abs(y - startY) < 4) return;
        lift(s);
        start = scrolled();
      }
      follow();
      if (!frame) frame = requestAnimationFrame(autoScroll);
    };
    const up = (e) => {
      if (e.pointerId === pointer) endRef.current(true);
    };
    const cancel = (e) => {
      if (e.pointerId === pointer) endRef.current(false);
    };
    const wheel = () => {
      if (s.lifted) follow();
    };
    const keys = (e) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      endRef.current(false);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("scroll", wheel, true);
    window.addEventListener("keydown", keys, true);
    s.stop = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("scroll", wheel, true);
      window.removeEventListener("keydown", keys, true);
    };
  };
  const startKeys = (id, handle2) => {
    const s = begin(id, handle2);
    if (!s) return;
    lift(s);
    const keys = (e) => {
      if (e.key === "Tab") return;
      const to = e.key === "ArrowUp" ? s.to - 1 : e.key === "ArrowDown" ? s.to + 1 : e.key === "Home" ? s.min : e.key === "End" ? s.max : null;
      const drop = e.key === " " || e.key === "Enter";
      if (to === null && !drop && e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      if (to === null) return endRef.current(drop);
      const next = Math.min(s.max, Math.max(s.min, to));
      if (next === s.to) return;
      const node = s.els[s.from];
      node.style.transition = prefersReducedMotion() ? "" : `transform ${GLIDE_MS}ms ease-out`;
      node.style.transform = `translateY(${rest(s, next)}px)`;
      place(s, next);
      reveal(node, s.tops[s.from] + rest(s, next), s.heights[s.from]);
    };
    window.addEventListener("keydown", keys, true);
    s.stop = () => window.removeEventListener("keydown", keys, true);
  };
  const reveal = (node, top, height) => {
    const s = session.current;
    const scroller = scrollerOf(node);
    const page = scroller === document.scrollingElement;
    const box = page ? { top: 0, bottom: window.innerHeight } : scroller.getBoundingClientRect();
    const by = top < box.top ? top - box.top : top + height > box.bottom ? top + height - box.bottom : 0;
    if (!s || !by) return;
    const was = scroller.scrollTop;
    scroller.scrollTop += by;
    const done = scroller.scrollTop - was;
    s.tops = s.tops.map((t) => t - done);
  };
  const item = (id) => {
    let props = cache.current.items.get(id);
    if (!props) {
      props = { ref: (node) => {
        if (node) nodes.current.set(id, node);
        else nodes.current.delete(id);
      }, "data-reorder-item": "" };
      cache.current.items.set(id, props);
    }
    return props;
  };
  const actions = React.useRef({ startPointer, startKeys });
  actions.current = { startPointer, startKeys };
  const handle = (id) => {
    let props = cache.current.handles.get(id);
    if (!props) {
      props = {
        onPointerDown: (event) => actions.current.startPointer(id, event),
        onKeyDown: (event) => {
          if (event.key !== " " && event.key !== "Enter" || session.current) return;
          event.preventDefault();
          actions.current.startKeys(id, event.currentTarget);
        },
        // a screen reader presses with a click and sends no key
        onClick: (event) => {
          if (event.detail !== 0) return;
          if (session.current) endRef.current(true);
          else actions.current.startKeys(id, event.currentTarget);
        },
        onBlur: () => {
          if (session.current?.id === id) endRef.current(false);
        },
        "aria-describedby": hintId,
        "data-reorder-handle": "",
        style: { touchAction: "none" }
      };
      cache.current.handles.set(id, props);
    }
    return props;
  };
  const status = React.createElement(
    React.Fragment,
    null,
    React.createElement("span", { id: hintId, hidden: true }, options.labels?.instructions ?? WORDS.instructions),
    React.createElement("span", { ref: live, role: "status", "aria-live": "assertive", className: "sr-only" })
  );
  return { item, handle, status };
}
var GLIDE_MS = 160;
var EDGE = 48;
var at = (name, position, total) => `${name ? `${name}, ` : ""}position ${position} of ${total}`;
var WORDS = {
  instructions: "Press Space or Enter to pick up, the arrow keys to move, Space or Enter to drop, Escape to cancel.",
  pickedUp: (name, position, total) => `Picked up. ${at(name, position, total)}.`,
  moved: (name, position, total) => `${at(name, position, total)}.`,
  dropped: (name, position, total) => `Dropped. ${at(name, position, total)}.`,
  cancelled: (name, position, total) => `Cancelled. ${at(name, position, total)}.`
};
function scrollerOf(node) {
  for (let el = node.parentElement; el && el !== document.body; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY)) return el;
  }
  return document.scrollingElement ?? document.documentElement;
}

export { useReorder };
//# sourceMappingURL=chunk-HWY36NNX.js.map
//# sourceMappingURL=chunk-HWY36NNX.js.map