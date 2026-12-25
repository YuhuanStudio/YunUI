"use client";
import { onScreen } from './chunk-OCJQC4E6.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var INSET = 10;
var CELL = 4;
var PITCH = 5;
var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
var noise = (x, y) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
var reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
function paint(canvas, m, last, now, still) {
  const ctx = canvas.getContext?.("2d");
  if (!ctx) return;
  const { clientWidth: w, clientHeight: h } = canvas;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const [cw, ch] = [Math.round(w * dpr), Math.round(h * dpr)];
  if (canvas.width !== cw || canvas.height !== ch) {
    canvas.width = cw;
    canvas.height = ch;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const strength = clamp(m.x / last, 0, 1);
  const at = (x) => INSET + (w - INSET * 2) * x / last;
  const knob = at(m.x);
  const end = strength > 0.01 ? knob + INSET : 0;
  const rows = Math.floor(h / PITCH);
  const top = (h - rows * PITCH + (PITCH - CELL)) / 2;
  const ink = getComputedStyle(canvas).color;
  const stir = Math.min(0.35, Math.abs(m.v) * 0.05);
  const age = m.wave && !still ? (now - m.wave.at) / 620 : 1;
  const front = m.wave && age < 1 ? { x: at(m.wave.x), r: (1 - (1 - age) ** 2) * w * (0.28 + 0.55 * m.wave.power), a: (1 - age) * (0.35 + 0.65 * m.wave.power) } : null;
  const band = strength > 0.99 && !still ? now / 2400 % 1.5 * w : -1;
  for (const inside of [true, false]) {
    if (inside ? !end : !front) continue;
    ctx.save();
    ctx.beginPath();
    if (inside) ctx.roundRect?.(0, 0, end, h, h / 2);
    else ctx.rect(end, 0, w - end, h);
    ctx.clip();
    for (let c = 0; c * PITCH < w; c++) {
      const x = c * PITCH + 0.5;
      if (inside ? x >= end : x + CELL <= end) continue;
      const near = end ? clamp((x + CELL) / end, 0, 1) : 0;
      for (let r = 0; r < rows; r++) {
        const seed = noise(c, r);
        let lit = 0;
        if (inside) {
          const flicker = 0.5 + 0.5 * Math.sin(now / (420 + 620 * noise(r, c)) + seed * 6.28);
          lit = near * (0.35 + 0.65 * strength) - seed * 0.75 + flicker * 0.32 + stir;
          if (band >= 0) lit += Math.max(0, 1 - Math.abs(x - band) / 26) * 0.5;
        }
        if (front) {
          const d = Math.hypot(x - front.x, top + r * PITCH - h / 2);
          lit += Math.max(0, 1 - Math.abs(d - front.r) / 16) * front.a * (0.45 + seed * 0.75);
        }
        if (lit <= 0.02) continue;
        ctx.globalAlpha = Math.min(inside ? 0.68 : 0.75, lit * 0.8);
        ctx.fillStyle = inside ? "#fff" : ink;
        ctx.fillRect(x, top + r * PITCH, CELL, CELL);
      }
    }
    ctx.restore();
  }
}
function StepSlider({ label, steps, value, onValueChange, disabled, className }) {
  const last = Math.max(1, steps.length - 1);
  const at = Math.max(
    0,
    steps.findIndex((s) => s.value === value)
  );
  const [preview, setPreview] = React.useState(null);
  const [over, setOver] = React.useState(null);
  const shown = preview ?? at;
  const from = React.useRef(shown);
  const rise = shown >= from.current;
  React.useEffect(() => {
    from.current = shown;
  }, [shown]);
  const root = React.useRef(null);
  const canvas = React.useRef(null);
  const m = React.useRef({ x: at, to: at, v: 0, dragging: false, over: 0, wave: null }).current;
  const frame = React.useRef(0);
  const clock = React.useRef({ last: 0, drawn: 0, seen: true, rest: 0 }).current;
  const write = React.useCallback(() => {
    const el = root.current;
    if (!el) return;
    const speed = Math.min(1, Math.abs(m.v) / 14);
    const pull = Math.abs(m.over);
    el.style.setProperty("--p", String(clamp(m.x / last, 0, 1)));
    el.style.setProperty("--sx", String(1 + speed * 0.32 + pull * 0.12));
    el.style.setProperty("--sy", String(1 - speed * 0.16 - pull * 0.08));
    el.style.setProperty("--pull", String(m.over));
  }, [last, m]);
  const tick = React.useCallback(
    (now) => {
      const dt = Math.min(0.032, (now - (clock.last || now)) / 1e3);
      clock.last = now;
      const [k, c] = m.dragging ? [900, 52] : [420, 27];
      m.v += ((m.to - m.x) * k - m.v * c) * dt;
      m.x += m.v * dt;
      if (!m.dragging) m.over += -m.over * Math.min(1, dt * 14);
      const moving = m.dragging || Math.abs(m.to - m.x) > 1e-3 || Math.abs(m.v) > 0.01 || Math.abs(m.over) > 4e-3;
      if (!moving) {
        m.x = m.to;
        m.v = 0;
        m.over = 0;
      }
      write();
      const waving = !!m.wave && now - m.wave.at < 620;
      if (canvas.current && (moving || waving || now - clock.drawn > 40)) {
        clock.drawn = now;
        paint(canvas.current, m, last, now, false);
      }
      if (moving || waving) frame.current = requestAnimationFrame(tick);
      else {
        frame.current = 0;
        clock.last = 0;
        if (m.x > 0 && clock.seen) clock.rest = setTimeout(() => {
          clock.rest = 0;
          frame.current ||= requestAnimationFrame(tick);
        }, 34);
      }
    },
    [clock, last, m, write]
  );
  const run = React.useCallback(() => {
    if (reduced()) {
      m.x = m.to;
      m.v = 0;
      m.over = 0;
      write();
      if (canvas.current) paint(canvas.current, m, last, 1200, true);
    } else {
      clearTimeout(clock.rest || void 0);
      clock.rest = 0;
      frame.current ||= requestAnimationFrame(tick);
    }
  }, [last, m, tick, write]);
  React.useLayoutEffect(() => {
    if (!m.dragging) m.to = at;
    run();
  }, [at, m, run]);
  React.useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      clearTimeout(clock.rest || void 0);
      frame.current = 0;
    },
    [clock]
  );
  React.useEffect(() => {
    if (!root.current) return;
    return onScreen(root.current, (seen) => {
      const back = seen && !clock.seen;
      clock.seen = seen;
      root.current?.toggleAttribute("data-offscreen", !seen);
      if (back) run();
    });
  }, [clock, run]);
  const wave = (i) => {
    m.wave = { x: i, at: typeof performance === "undefined" ? 0 : performance.now(), power: i / last };
  };
  const choose = (i) => {
    const next = steps[i];
    if (!next) return;
    m.to = i;
    if (i !== at) {
      wave(i);
      onValueChange(next.value);
    }
    run();
  };
  const place = (clientX) => {
    const r = root.current.getBoundingClientRect();
    return (clientX - r.left - INSET) / Math.max(1, r.width - INSET * 2) * last;
  };
  const grab = React.useRef(null);
  const follow = (clientX) => {
    const raw = place(clientX);
    const held = clamp(raw, 0, last);
    const near = Math.round(held);
    const off = held - near;
    m.to = near + Math.sign(off) * 0.5 * (Math.abs(off) * 2) ** 1.7;
    m.over = raw === held ? 0 : Math.sign(raw - held) * (1 - 1 / (1 + Math.abs(raw - held) * 1.2));
    const g = grab.current;
    if (g && near !== g.near) {
      g.near = near;
      wave(near);
      setPreview(near);
      navigator.vibrate?.(near === last ? 14 : 6);
    }
    run();
  };
  const drop = (commit) => {
    const g = grab.current;
    if (!g) return;
    grab.current = null;
    m.dragging = false;
    setPreview(null);
    if (commit) choose(g.near);
    else {
      m.to = at;
      run();
    }
  };
  const roll = "motion-reduce:animate-none";
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "step-slider", className: cn("w-full", disabled && "opacity-50", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-1 flex items-baseline justify-between gap-3 text-xs", children: [
      /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate text-foreground", title: label, children: label }),
      /* @__PURE__ */ jsx("span", { className: "overflow-hidden", children: /* @__PURE__ */ jsx("span", { "data-rise": rise, className: cn("yunui-step-name block font-semibold", roll, shown === 0 ? "text-muted-foreground" : "yunui-step-ink"), children: steps[shown]?.label }, shown) })
    ] }),
    /* @__PURE__ */ jsxs(
      "div",
      {
        ref: root,
        "data-dragging": preview !== null || void 0,
        "data-last": shown === last || void 0,
        className: cn("yunui-step group/step relative flex h-7 touch-none select-none items-center", disabled ? "cursor-not-allowed" : "cursor-grab active:cursor-grabbing"),
        style: { ["--p"]: at / last },
        onPointerDown: (e) => {
          if (disabled || e.button !== 0 || grab.current) return;
          e.preventDefault();
          e.currentTarget.setPointerCapture?.(e.pointerId);
          e.currentTarget.querySelector("[role=slider]")?.focus({ preventScroll: true });
          grab.current = { id: e.pointerId, near: at };
          m.dragging = true;
          setOver(null);
          setPreview(at);
          follow(e.clientX);
        },
        onPointerMove: (e) => {
          if (grab.current?.id === e.pointerId) follow(e.clientX);
          else if (!disabled && e.pointerType === "mouse") setOver(Math.round(clamp(place(e.clientX), 0, last)));
        },
        onPointerUp: (e) => grab.current?.id === e.pointerId && drop(true),
        onPointerCancel: (e) => grab.current?.id === e.pointerId && drop(false),
        onLostPointerCapture: (e) => grab.current?.id === e.pointerId && drop(false),
        onPointerLeave: () => setOver(null),
        children: [
          /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "yunui-step-glow absolute inset-x-0 h-5 rounded-full" }),
          /* @__PURE__ */ jsxs("span", { "aria-hidden": true, className: "yunui-step-track absolute inset-x-0 h-5 overflow-hidden rounded-full", children: [
            /* @__PURE__ */ jsx("span", { className: "yunui-step-fill absolute inset-y-0 left-0 rounded-full" }),
            /* @__PURE__ */ jsx("canvas", { ref: canvas, className: "yunui-step-pixels absolute inset-0 size-full" }),
            steps.map((s, i) => /* @__PURE__ */ jsx(
              "span",
              {
                "data-stop": "",
                className: cn(
                  "absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[scale,background-color] duration-(--dur-fast)",
                  i < shown ? "bg-white/60" : "bg-muted-foreground/45",
                  over === i && preview === null && i !== shown && "scale-[2]"
                ),
                style: { left: `calc(${INSET}px + (100% - ${INSET * 2}px) * ${i / last})` }
              },
              s.value
            ))
          ] }),
          /* @__PURE__ */ jsx(
            "span",
            {
              role: "slider",
              tabIndex: disabled ? -1 : 0,
              "aria-label": label,
              "aria-orientation": "horizontal",
              "aria-valuemin": 0,
              "aria-valuemax": last,
              "aria-valuenow": shown,
              "aria-valuetext": steps[shown]?.label,
              "aria-disabled": disabled || void 0,
              className: "yunui-step-knob absolute hit-area size-4 rounded-full bg-white focus-ring",
              onKeyDown: (e) => {
                if (disabled || grab.current) return;
                const i = { ArrowRight: at + 1, ArrowUp: at + 1, PageUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, PageDown: at - 1, Home: 0, End: last }[e.key];
                if (i === void 0) return;
                e.preventDefault();
                const next = clamp(i, 0, last);
                if (next === at && i !== at) m.over = Math.sign(i - at) * 0.5;
                choose(next);
              }
            }
          )
        ]
      }
    )
  ] });
}

export { StepSlider };
//# sourceMappingURL=chunk-DKXU2MIV.js.map
//# sourceMappingURL=chunk-DKXU2MIV.js.map