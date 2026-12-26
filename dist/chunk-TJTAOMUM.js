"use client";
import { layoutWorkflow } from './chunk-FHLVHBRM.js';
import { stateMark } from './chunk-DGOI6HJ3.js';
import { NavStateIndicator } from './chunk-ZZRQXLET.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { sameNode } from './chunk-SPWF3RB2.js';
import { useClientWidth } from './chunk-5Z23PGLO.js';
import { IconAction } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useIsomorphicLayoutEffect } from './chunk-DTKNU54Y.js';
import { memo, useState, useId, useRef, useEffect } from 'react';
import { Minus, Plus, Maximize } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var LABELS = {
  canvas: "Workflow",
  steps: "Workflow steps",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  fit: "Fit to view",
  help: "Arrow keys move between steps. Enter selects. Plus and minus zoom, 0 fits.",
  editHelp: "Arrow keys move between steps. Shift and an arrow key moves the step. Enter selects. Plus and minus zoom, 0 fits.",
  stepOf: (at, count) => `Step ${at} of ${count}`,
  next: "Next",
  end: "Last step",
  empty: "No steps yet",
  touchHint: "Two fingers move and zoom. Tap the canvas to use one.",
  status: { pending: "Queued", running: "Running", done: "Done", warning: "Warning", failed: "Failed", waiting: "Waiting", paused: "Paused", cancelled: "Stopped" }
};
var MIN = 0.2;
var MAX = 2;
var DOTS = 20;
var HEIGHT = 72;
var READABLE = 0.7;
var GAP_X = 16;
var clamp = (value, min, max) => Math.min(max, Math.max(min, value));
var URGENT = { failed: true, waiting: true, warning: true };
var INTERACTIVE = "button, a, input, textarea, select, label, [contenteditable]:not([contenteditable=false]), [role=button], [role=slider], [role=switch], [data-nodrag]";
function route(x1, y1, x2, y2, side) {
  const arrow = `M${x2 - 4} ${y2 - 5}L${x2} ${y2}L${x2 + 4} ${y2 - 5}`;
  if (y2 - y1 > 12) {
    const bend = Math.max((y2 - y1) * 0.5, 16);
    return { d: `M${x1} ${y1}C${x1} ${y1 + bend} ${x2} ${y2 - bend} ${x2} ${y2}${arrow}`, x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
  }
  return { d: `M${x1} ${y1}C${x1} ${y1 + 48} ${side} ${y1 + 48} ${side} ${(y1 + y2) / 2}S${x2} ${y2 - 48} ${x2} ${y2}${arrow}`, x: side, y: (y1 + y2) / 2 };
}
var Step = /* @__PURE__ */ memo(function Step2({ step, width, selected, current, editable, status, linked, keep }) {
  const running = step.status === "running";
  const quiet = step.status === "done" || running;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: (node) => keep(step.id, node),
      "data-step": step.id,
      "data-status": step.status,
      role: "button",
      "aria-pressed": selected,
      "aria-label": [step.kind, step.title, status, linked].filter(Boolean).join(", "),
      "aria-keyshortcuts": editable ? "Shift+ArrowUp Shift+ArrowDown Shift+ArrowLeft Shift+ArrowRight" : void 0,
      tabIndex: current ? 0 : -1,
      className: cn("absolute left-0 top-0 rounded-2xl border bg-card text-start focus-ring", selected ? "border-edge bg-popover shadow-raised" : "border-border", editable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"),
      style: { width },
      children: [
        /* @__PURE__ */ jsx(NavStateIndicator, { active: selected || running, running, style: { top: step.kind ? 36 : 20, left: "auto", insetInlineStart: "var(--line-x)" } }),
        /* @__PURE__ */ jsxs("div", { className: cn("flex min-w-0 items-start gap-2 px-(--row-x) pt-2.5", step.body != null ? "pb-1.5" : "pb-2.5"), children: [
          step.status || step.icon ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex h-5 w-3.5 shrink-0 items-center justify-center text-muted-foreground", children: step.status ? stateMark(step.status) : step.icon }) : null,
          /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
            step.kind ? /* @__PURE__ */ jsx("div", { title: step.kind, className: "truncate text-2xs leading-4 text-muted-foreground", children: step.kind }) : null,
            /* @__PURE__ */ jsx("div", { title: step.title, className: "line-clamp-2 break-words text-ui font-medium leading-5 text-foreground", children: step.title }),
            step.description ? /* @__PURE__ */ jsx("div", { title: step.description, className: "line-clamp-2 break-words text-xs text-muted-foreground", children: step.description }) : null,
            status && !quiet ? /* @__PURE__ */ jsx("div", { className: cn("mt-1 truncate text-xs", URGENT[step.status] ? "text-soft" : "text-muted-foreground"), children: status }) : null
          ] })
        ] }),
        step.body != null ? /* @__PURE__ */ jsx("div", { className: cn("min-w-0 cursor-auto pb-2.5 pe-(--row-x) text-xs text-foreground", step.status || step.icon ? "ps-[calc(var(--row-x)+1.375rem)]" : "ps-(--row-x)"), children: step.body }) : null
      ]
    }
  );
}, (a, b) => a.width === b.width && a.selected === b.selected && a.current === b.current && a.editable === b.editable && a.status === b.status && a.linked === b.linked && a.keep === b.keep && sameNode(a.step, b.step));
function WorkflowCanvas({ steps, links, positions, editable = false, onMove, selected, defaultSelected = null, onSelect, stepWidth: givenWidth, wheel = "page", height = 420, labels, className, style, ...props }) {
  const text = { ...mergeLabels(LABELS, labels), status: mergeLabels(LABELS.status, labels?.status) };
  const [own, setOwn] = useState(defaultSelected);
  const chosen = selected !== void 0 ? selected : own;
  const [focused, setFocused] = useState(null);
  const current = steps.some((s) => s.id === focused) ? focused : steps.some((s) => s.id === chosen) ? chosen : steps[0]?.id;
  const helpId = useId();
  const port = useRef(null);
  const frameWidth = useClientWidth(port);
  const stepWidth = givenWidth ?? (frameWidth > 0 && frameWidth < 480 ? 168 : 208);
  const [engaged, setEngaged] = useState(false);
  const [hint, setHint] = useState("off");
  useEffect(() => {
    if (typeof hint !== "number") return;
    const timer = setTimeout(() => setHint("seen"), 4e3);
    return () => clearTimeout(timer);
  }, [hint]);
  useEffect(() => {
    if (!engaged) return;
    const away = (event) => {
      if (!event.composedPath().includes(port.current.parentElement)) setEngaged(false);
    };
    document.addEventListener("pointerdown", away, true);
    return () => document.removeEventListener("pointerdown", away, true);
  }, [engaged]);
  const taken = engaged || editable;
  const world = useRef(null);
  const dots = useRef(null);
  const percent = useRef(null);
  const sceneRef = useRef(null);
  const scene = sceneRef.current ??= { at: /* @__PURE__ */ new Map(), moved: /* @__PURE__ */ new Map(), heights: /* @__PURE__ */ new Map(), cards: /* @__PURE__ */ new Map(), paths: [], tags: [], view: { x: 0, y: 0, k: 1 }, touched: false, width: stepWidth, links, out: /* @__PURE__ */ new Map(), near: /* @__PURE__ */ new Map() };
  scene.width = stepWidth;
  if (scene.links !== links || !scene.out.size) {
    scene.links = links;
    scene.out = /* @__PURE__ */ new Map();
    scene.near = /* @__PURE__ */ new Map();
    links.forEach((link, i) => {
      const push = (map, key) => {
        const list = map.get(key);
        if (list) list.push(i);
        else map.set(key, [i]);
      };
      push(scene.out, link.from);
      push(scene.near, link.from);
      if (link.to !== link.from) push(scene.near, link.to);
    });
  }
  const latest = useRef({ steps, onMove, editable, wheel, touch: taken, select: (_) => {
  } });
  latest.current = { steps, onMove, editable, wheel, touch: taken, select: (id) => {
    if (selected === void 0) setOwn(id);
    onSelect?.(id);
  } };
  const [api] = useState(() => {
    const s = () => sceneRef.current;
    const tall = (id) => s().heights.get(id) || HEIGHT;
    const drawLink = (i) => {
      const scene2 = s();
      const link = scene2.links[i];
      const from = link && scene2.at.get(link.from);
      const to = link && scene2.at.get(link.to);
      const path = scene2.paths[i];
      if (!path) return;
      if (!from || !to) {
        path.setAttribute("d", "");
        if (scene2.tags[i]) scene2.tags[i].style.display = "none";
        return;
      }
      const out = scene2.out.get(link.from);
      const mine = to.x;
      let slot = 0;
      for (const other of out) {
        const x = scene2.at.get(scene2.links[other].to)?.x ?? 0;
        if (x < mine || x === mine && other < i) slot++;
      }
      const x1 = from.x + scene2.width * (slot + 1) / (out.length + 1);
      const shape = route(x1, from.y + tall(link.from), to.x + scene2.width / 2, to.y, Math.max(from.x, to.x) + scene2.width + 24);
      path.setAttribute("d", shape.d);
      const tag = scene2.tags[i];
      if (tag) {
        tag.style.display = "";
        tag.style.transform = `translate(${shape.x}px, ${shape.y}px) translate(-50%, -50%)`;
      }
    };
    const place = (id) => {
      const at = s().at.get(id);
      const card = s().cards.get(id);
      if (at && card) card.style.transform = `translate(${at.x}px, ${at.y}px)`;
    };
    const move = (id, to) => {
      s().at.set(id, to);
      s().moved.set(id, to);
      place(id);
      const touched = new Set(s().near.get(id));
      for (const i of s().near.get(id) ?? []) if (s().links[i].to === id) for (const sibling of s().out.get(s().links[i].from)) touched.add(sibling);
      for (const i of touched) drawLink(i);
    };
    const paint = () => {
      const { x, y, k } = s().view;
      if (world.current) world.current.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
      const layer = dots.current;
      if (layer) {
        let gap = DOTS * k;
        while (gap < 12) gap *= 2;
        const size = `${gap}px ${gap}px`;
        if (layer.style.backgroundSize !== size) {
          layer.style.backgroundSize = size;
          layer.style.inset = `${-gap}px`;
        }
        layer.style.transform = `translate(${x % gap}px, ${y % gap}px)`;
      }
      const words = `${Math.round(k * 100)}%`;
      if (percent.current && percent.current.textContent !== words) percent.current.textContent = words;
    };
    const bounds = () => {
      let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
      for (const [id, at] of s().at) {
        left = Math.min(left, at.x);
        top = Math.min(top, at.y);
        right = Math.max(right, at.x + s().width);
        bottom = Math.max(bottom, at.y + tall(id));
      }
      return left < right ? { left, top, width: right - left, height: bottom - top } : null;
    };
    const fit = (readable) => {
      const box = bounds();
      const el = port.current;
      if (!box || !el || !el.clientWidth) return;
      const room = { width: el.clientWidth - 24, height: el.clientHeight - 64 };
      const whole = Math.min(room.width / box.width, room.height / box.height, 1);
      const cut = readable && whole < READABLE;
      let k = cut ? clamp(room.width / box.width, READABLE, 1) : clamp(whole, MIN, 1);
      let top = Math.max(12, 12 + (room.height - box.height * k) / 2);
      if (cut) {
        const cards = [...s().at].map(([id, at]) => ({ from: at.y - box.top, to: at.y - box.top + tall(id) })).sort((a, b) => a.from - b.from);
        const gaps = [];
        let reached = 0;
        for (const card of cards) {
          if (reached && card.from > reached) gaps.push((reached + card.from) / 2);
          reached = Math.max(reached, card.to);
        }
        const edge = el.clientHeight - 12;
        const next = gaps.find((gap) => gap * k > edge);
        if (next !== void 0 && edge / next >= Math.max(READABLE, k * 0.85)) k = edge / next;
        const last = gaps.filter((gap) => gap * k <= edge + 0.5).pop();
        top = last === void 0 ? 12 : el.clientHeight - last * k;
      }
      const wide = box.width * k > room.width + 0.5;
      const first = s().at.get(latest.current.steps[0]?.id ?? "");
      s().view = {
        k,
        // too wide to show at a readable size: the first step is what is centred
        x: wide && first ? el.clientWidth / 2 - (first.x + s().width / 2) * k : (el.clientWidth - box.width * k) / 2 - box.left * k,
        y: top - box.top * k
      };
      paint();
    };
    const zoom = (factor, cx, cy) => {
      const el = port.current;
      if (!el) return;
      const view = s().view;
      const k = clamp(view.k * factor, MIN, MAX);
      const x = cx ?? el.clientWidth / 2;
      const y = cy ?? el.clientHeight / 2;
      s().view = { k, x: x - (x - view.x) / view.k * k, y: y - (y - view.y) / view.k * k };
      s().touched = true;
      paint();
    };
    const pan = (dx, dy) => {
      s().view.x += dx;
      s().view.y += dy;
      s().touched = true;
      paint();
    };
    const reveal = (id) => {
      const el = port.current;
      const at = s().at.get(id);
      if (!el || !at || !el.clientWidth) return;
      const { x, y, k } = s().view;
      const shift = (start, size, room) => start < 16 ? 16 - start : start + size > room - 16 ? Math.max(16 - start, room - 16 - start - size) : 0;
      const dx = shift(x + at.x * k, s().width * k, el.clientWidth);
      const dy = shift(y + at.y * k, tall(id) * k, el.clientHeight);
      if (dx || dy) pan(dx, dy);
    };
    const keep = (id, node) => {
      if (node) s().cards.set(id, node);
      else s().cards.delete(id);
    };
    return { tall, drawLink, place, move, paint, fit, zoom, pan, reveal, keep };
  });
  const lay = () => {
    for (const [id, card] of scene.cards) scene.heights.set(id, card.offsetHeight);
    const given = (step) => positions?.[step.id] ?? (step.x !== void 0 && step.y !== void 0 ? { x: step.x, y: step.y } : void 0);
    const auto = steps.some((step) => !given(step)) ? layoutWorkflow(steps, links, { width: stepWidth, height: HEIGHT, heights: scene.heights, gapX: GAP_X }) : null;
    scene.at = new Map(steps.map((step) => [step.id, scene.moved.get(step.id) ?? given(step) ?? auto.get(step.id) ?? { x: 0, y: 0 }]));
    for (const step of steps) api.place(step.id);
    for (let i = 0; i < links.length; i++) api.drawLink(i);
  };
  const held = useRef(positions);
  useIsomorphicLayoutEffect(() => {
    if (held.current !== positions) {
      held.current = positions;
      scene.moved.clear();
    }
    lay();
    if (scene.touched) api.paint();
    else api.fit(true);
  }, [steps, links, positions, stepWidth]);
  const relay = useRef(lay);
  relay.current = lay;
  useEffect(() => {
    const el = port.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      let grown = false;
      for (const [id, card] of scene.cards) if (card.offsetHeight !== scene.heights.get(id)) grown = true;
      if (grown) relay.current();
      if (!scene.touched) api.fit(true);
    });
    observer.observe(el);
    for (const card of scene.cards.values()) observer.observe(card);
    return () => observer.disconnect();
  }, [api, scene, steps]);
  useEffect(() => {
    const el = port.current;
    if (!el) return;
    const scene2 = sceneRef.current;
    const pointers = /* @__PURE__ */ new Map();
    let drag = null;
    let start = null;
    let moving = false;
    let dragged = false;
    let frame = 0;
    let next = null;
    const soon = (work) => {
      next = work;
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        next?.();
        next = null;
      });
    };
    const flush = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      next?.();
      next = null;
    };
    const local = (x, y) => {
      const box = el.getBoundingClientRect();
      return { x: x - box.left - el.clientLeft, y: y - box.top - el.clientTop };
    };
    const layer = (on) => {
      if (world.current) world.current.style.willChange = on ? "transform" : "";
    };
    const tell = (y) => {
      const top = clamp(local(0, y).y - 72, 8, Math.max(8, el.clientHeight - 72));
      setHint((h) => h === "off" ? top : h);
    };
    const down = (event) => {
      if (event.button > 1) return;
      const target = event.target;
      if (target.closest("[data-canvas-tools]")) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      dragged = false;
      const card = target.closest("[data-step]");
      const field = card && target.closest(INTERACTIVE) !== card && card.contains(target.closest(INTERACTIVE));
      if (pointers.size > 1) {
        drag = null;
        start = null;
        return;
      }
      if (field) {
        start = null;
        return;
      }
      const id = card?.dataset.step ?? null;
      start = { x: event.clientX, y: event.clientY, step: id, card: Boolean(card) };
      drag = id && latest.current.editable && event.button === 0 ? { id, from: { ...scene2.at.get(id) }, x: event.clientX, y: event.clientY } : null;
    };
    const move = (event) => {
      const before = pointers.get(event.pointerId);
      if (!before) return;
      const now = { x: event.clientX, y: event.clientY };
      if (pointers.size > 1) {
        pointers.set(event.pointerId, now);
        return;
      }
      pointers.set(event.pointerId, now);
      if (!start && !moving) return;
      if (!moving) {
        if (Math.hypot(now.x - start.x, now.y - start.y) < 4) return;
        if (event.pointerType === "touch" && !latest.current.touch) {
          start = null;
          drag = null;
          dragged = true;
          tell(event.clientY);
          return;
        }
        moving = true;
        dragged = true;
        el.setPointerCapture?.(event.pointerId);
        el.dataset.moving = drag ? "step" : "canvas";
        if (drag) scene2.cards.get(drag.id)?.style.setProperty("z-index", "1");
        else layer(true);
      }
      event.preventDefault();
      if (drag) {
        const held2 = drag;
        soon(() => api.move(held2.id, { x: Math.round(held2.from.x + (now.x - held2.x) / scene2.view.k), y: Math.round(held2.from.y + (now.y - held2.y) / scene2.view.k) }));
      } else {
        const from = start ?? { x: before.x, y: before.y };
        soon(() => {
          api.pan(now.x - from.x, now.y - from.y);
          if (start) {
            start.x = now.x;
            start.y = now.y;
          }
        });
      }
    };
    const up = (event) => {
      if (!pointers.delete(event.pointerId)) return;
      if (event.type === "pointercancel" && event.pointerType === "touch" && !latest.current.touch) tell(event.clientY);
      flush();
      if (pointers.size) {
        start = null;
        drag = null;
        return;
      }
      if (drag && moving) {
        const to = scene2.at.get(drag.id);
        scene2.cards.get(drag.id)?.style.removeProperty("z-index");
        latest.current.onMove?.(drag.id, to);
      }
      if (!moving && start && event.type === "pointerup" && event.button === 0) {
        if (start.step) {
          latest.current.select(start.step);
          setFocused(start.step);
          scene2.cards.get(start.step)?.focus({ preventScroll: true });
        } else latest.current.select(null);
        if (event.pointerType === "touch") {
          setEngaged(true);
          setHint((h) => h === "off" ? h : "seen");
        }
      }
      drag = null;
      start = null;
      moving = false;
      delete el.dataset.moving;
      layer(false);
    };
    let pair = null;
    let fingers = 0;
    const touched = (event) => {
      fingers = event.touches.length;
      if (event.touches.length !== 2) {
        pair = null;
        return;
      }
      event.preventDefault();
      const [a, b] = [event.touches[0], event.touches[1]];
      const now = { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2, d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) };
      if (pair && event.type === "touchmove") {
        const at = local(now.x, now.y);
        api.pan(now.x - pair.x, now.y - pair.y);
        if (pair.d > 0) api.zoom(now.d / pair.d, at.x, at.y);
        dragged = true;
      }
      pair = now;
    };
    const click = (event) => {
      if (dragged) {
        event.stopPropagation();
        event.preventDefault();
        dragged = false;
      }
    };
    const wheeled = (event) => {
      const zooming = event.ctrlKey || event.metaKey || latest.current.wheel === "zoom";
      if (!zooming) {
        if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
        event.preventDefault();
        api.pan(-event.deltaX, -event.deltaY);
        return;
      }
      event.preventDefault();
      const at = local(event.clientX, event.clientY);
      const unit = event.deltaMode === 1 ? 16 : 1;
      api.zoom(Math.exp(clamp(-event.deltaY * unit, -60, 60) * 0.01), at.x, at.y);
    };
    let scale = 1;
    const gesture = (event) => {
      const e = event;
      e.preventDefault();
      if (event.type === "gesturestart") scale = 1;
      else if (!pointers.size && !fingers) {
        const at = local(e.clientX, e.clientY);
        api.zoom(e.scale / scale, at.x, at.y);
        scale = e.scale;
      }
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    const touches = ["touchstart", "touchmove", "touchend", "touchcancel"];
    for (const type of touches) el.addEventListener(type, touched, { passive: false });
    el.addEventListener("wheel", wheeled, { passive: false });
    el.addEventListener("gesturestart", gesture);
    el.addEventListener("gesturechange", gesture);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
      for (const type of touches) el.removeEventListener(type, touched);
      el.removeEventListener("wheel", wheeled);
      el.removeEventListener("gesturestart", gesture);
      el.removeEventListener("gesturechange", gesture);
    };
  }, [api]);
  const focusStep = (id) => {
    setFocused(id);
    scene.cards.get(id)?.focus({ preventScroll: true });
    api.reveal(id);
  };
  const neighbour = (id, key) => {
    const x = (other) => scene.at.get(other)?.x ?? 0;
    const mine = scene.at.get(id);
    if (!mine) return void 0;
    const nearest = (list) => list.sort((a, b) => Math.abs(x(a) - mine.x) - Math.abs(x(b) - mine.x))[0];
    if (key === "ArrowDown") return nearest(links.filter((l) => l.from === id).map((l) => l.to));
    if (key === "ArrowUp") return nearest(links.filter((l) => l.to === id).map((l) => l.from));
    const left = key === "ArrowLeft";
    const parents = new Set(links.filter((l) => l.to === id).map((l) => l.from));
    const beside = (other) => other !== id && (left ? x(other) < mine.x : x(other) > mine.x);
    const siblings = links.filter((l) => parents.has(l.from)).map((l) => l.to).filter(beside);
    const row = siblings.length ? siblings : steps.map((s) => s.id).filter((other) => beside(other) && Math.abs(scene.at.get(other).y - mine.y) < api.tall(id));
    return nearest(row);
  };
  const onKeyDown = (event) => {
    props.onKeyDown?.(event);
    const target = event.target;
    const id = target.dataset.step;
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || !id && target !== port.current) return;
    if (event.key === "+" || event.key === "=") api.zoom(1.2);
    else if (event.key === "-") api.zoom(1 / 1.2);
    else if (event.key === "0") {
      scene.touched = false;
      api.fit(false);
    } else if (!id) {
      if (!event.key.startsWith("Arrow")) return;
      api.pan(event.key === "ArrowLeft" ? 40 : event.key === "ArrowRight" ? -40 : 0, event.key === "ArrowUp" ? 40 : event.key === "ArrowDown" ? -40 : 0);
    } else if (event.key === "Enter" || event.key === " ") latest.current.select(chosen === id ? null : id);
    else if (event.key === "Escape") {
      if (chosen === null) return;
      latest.current.select(null);
    } else if (event.key === "Home") focusStep(steps[0].id);
    else if (event.key === "End") focusStep(steps[steps.length - 1].id);
    else if (event.key.startsWith("Arrow")) {
      if (event.shiftKey) {
        if (!editable) return;
        const at = scene.at.get(id);
        const to = { x: at.x + (event.key === "ArrowLeft" ? -DOTS : event.key === "ArrowRight" ? DOTS : 0), y: at.y + (event.key === "ArrowUp" ? -DOTS : event.key === "ArrowDown" ? DOTS : 0) };
        api.move(id, to);
        api.reveal(id);
        onMove?.(id, to);
      } else {
        const to = neighbour(id, event.key);
        if (to !== void 0) focusStep(to);
      }
    } else return;
    event.preventDefault();
  };
  const names = new Map(steps.map((s) => [s.id, s.title]));
  const after = (id) => (scene.out.get(id) ?? []).map((i) => links[i]).filter((l) => names.has(l.to)).map((l) => l.label ? `${l.label}: ${names.get(l.to)}` : names.get(l.to));
  const statusOf = (step) => step.status ? step.statusLabel ?? text.status[step.status] : void 0;
  const lit = (link) => chosen !== null && (link.from === chosen || link.to === chosen);
  const button = (label, glyph, run) => /* @__PURE__ */ jsx(IconAction, { size: "md", label, className: "hit-area", onClick: run, children: glyph });
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "workflow-canvas", ...props, onKeyDown, className: cn("relative min-w-0 overflow-clip rounded-2xl border border-border bg-background", className), style: { height, ...style }, children: [
    /* @__PURE__ */ jsxs(
      "div",
      {
        ref: port,
        role: "group",
        "aria-label": text.canvas,
        "data-engaged": taken || void 0,
        style: { touchAction: taken ? "none" : "pan-x pan-y" },
        "aria-describedby": helpId,
        tabIndex: steps.length ? -1 : void 0,
        className: "absolute inset-0 cursor-grab select-none overflow-clip rounded-[inherit] data-[moving]:cursor-grabbing focus-ring-inset",
        children: [
          /* @__PURE__ */ jsx("div", { ref: dots, "aria-hidden": true, className: "pointer-events-none absolute -inset-5 bg-[radial-gradient(circle,var(--border-default)_1.2px,transparent_1.7px)] bg-[length:20px_20px]" }),
          /* @__PURE__ */ jsxs("div", { ref: world, className: "absolute left-0 top-0 origin-top-left", children: [
            /* @__PURE__ */ jsx("svg", { "aria-hidden": true, className: "pointer-events-none absolute left-0 top-0 size-px overflow-visible", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", children: links.map((link, i) => /* @__PURE__ */ jsx("path", { ref: (node) => {
              scene.paths[i] = node;
            }, "data-lit": lit(link) || void 0, className: lit(link) ? "stroke-muted-foreground" : "stroke-(--border-strong)", strokeWidth: "1.5" }, `${link.from} ${link.to} ${i}`)) }),
            links.map((link, i) => link.label ? /* @__PURE__ */ jsx("span", { ref: (node) => {
              scene.tags[i] = node;
            }, "aria-hidden": true, title: link.label, className: cn("pointer-events-none absolute left-0 top-0 z-[1] max-w-36 truncate rounded-full border bg-popover px-2 py-0.5 text-2xs font-medium", lit(link) ? "border-edge text-foreground" : "border-border text-soft"), children: link.label }, `${link.from} ${link.to} ${i}`) : (scene.tags[i] = null, null)),
            steps.map((step) => /* @__PURE__ */ jsx(Step, { step, width: stepWidth, selected: chosen === step.id, current: current === step.id, editable, status: statusOf(step), linked: after(step.id).length ? `${text.next}: ${after(step.id).join(", ")}` : text.end, keep: api.keep }, step.id))
          ] })
        ]
      }
    ),
    steps.length === 0 ? /* @__PURE__ */ jsx("p", { className: "pointer-events-none absolute inset-0 m-0 flex items-center justify-center text-ui text-muted-foreground", children: text.empty }) : /* @__PURE__ */ jsxs("div", { "data-canvas-tools": true, className: "absolute bottom-3 end-3 flex items-center gap-0.5 rounded-full border border-border bg-popover p-0.5 shadow-raised", children: [
      button(text.zoomOut, /* @__PURE__ */ jsx(Minus, { "aria-hidden": true }), () => api.zoom(1 / 1.25)),
      /* @__PURE__ */ jsx("span", { ref: percent, "aria-hidden": true, className: "w-10 text-center text-2xs tabular-nums text-muted-foreground", children: "100%" }),
      button(text.zoomIn, /* @__PURE__ */ jsx(Plus, { "aria-hidden": true }), () => api.zoom(1.25)),
      button(text.fit, /* @__PURE__ */ jsx(Maximize, { "aria-hidden": true }), () => {
        scene.touched = false;
        api.fit(false);
      })
    ] }),
    typeof hint === "number" ? /* @__PURE__ */ jsx("p", { role: "status", style: { top: hint }, className: "pointer-events-none absolute inset-x-3 z-[2] mx-auto my-0 w-fit max-w-[calc(100%-1.5rem)] rounded-full border border-border bg-popover px-3 py-1.5 text-center text-xs text-soft shadow-raised", children: text.touchHint }) : null,
    /* @__PURE__ */ jsx("p", { id: helpId, className: "sr-only", children: editable ? text.editHelp : text.help }),
    /* @__PURE__ */ jsx("ol", { className: "sr-only", "aria-label": text.steps, children: steps.map((step, i) => /* @__PURE__ */ jsx("li", { children: [text.stepOf(i + 1, steps.length), step.kind, step.title, statusOf(step), step.description, after(step.id).length ? `${text.next}: ${after(step.id).join(", ")}` : text.end].filter(Boolean).join(". ") }, step.id)) })
  ] });
}

export { WorkflowCanvas };
//# sourceMappingURL=chunk-TJTAOMUM.js.map
//# sourceMappingURL=chunk-TJTAOMUM.js.map