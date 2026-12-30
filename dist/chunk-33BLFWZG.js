"use client";
import { orbMoves, orbMoments, orbStates } from './chunk-AFJZEHXK.js';
import { picturePixels } from './chunk-XYTODSI7.js';
import { clamp, bell, smooth, grain } from './chunk-SFKERM7S.js';
import { onScreen, ticker, reducedMotion } from './chunk-W2SXYN5U.js';

// src/voice/orb-engine.ts
var VOICED = /* @__PURE__ */ new Set(["hearing", "speaking"]);
var FACING = /* @__PURE__ */ new Set([orbMoves.gather, orbMoves.lean, orbMoves.sides]);
var HISTORY = 96;
var ALPHAS = 40;
var orbAcross = (px) => Math.max(9, Math.round(px / (3.1 + px * 0.0155)) | 1);
function orbSeed(seed = 1) {
  if (typeof seed === "number") return seed;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) hash = Math.imul(hash ^ seed.charCodeAt(i), 16777619);
  return 1 + (hash >>> 0) % 9973 / 101;
}
function squares(across) {
  const middle = (across - 1) / 2;
  const unit = middle + 0.35;
  const out = [];
  for (let i = 0; i < across; i += 1) {
    for (let j = 0; j < across; j += 1) {
      const x = (i - middle) / unit;
      const y = (j - middle) / unit;
      const d = Math.hypot(x, y);
      if (d <= 1.02) out.push({ column: i, row: j, x, y, d, angle: Math.atan2(y, x), grain: grain(i, j), light: 0, far: 0, edge: smooth((1.02 - d) * middle * 0.36) });
    }
  }
  return out;
}
function createOrb(canvas, read) {
  const context = canvas.getContext("2d");
  if (!context) {
    const none = () => () => {
    };
    return { grid: () => ({ across: 0, cells: [] }), cellAt: () => void 0, cellFrom: () => void 0, lights: () => new Float32Array(), set: () => {
    }, paint: none, show: none, clear: () => {
    }, moment: () => {
    }, move: () => void 0, stop: () => {
    } };
  }
  const c = context;
  const shown = /* @__PURE__ */ new Map();
  const voice = new Float32Array(HISTORY);
  const playing = [];
  const frame = {
    // no two start alike, and none at the start of its figures
    t: 20 + Math.random() * 60,
    since: 0,
    seed: 1,
    order: 6,
    progress: void 0,
    near: { x: 0, y: 0, by: 0 },
    alarm: false,
    waves: /* @__PURE__ */ new Map(),
    ago: (steps) => {
      const at = clamp(steps, 0, HISTORY - 2);
      const i = Math.floor(at);
      return voice[i] + (voice[i + 1] - voice[i]) * (at - i);
    }
  };
  const held = /* @__PURE__ */ new Map();
  const layers = [];
  const add = (paint, seconds = Infinity) => {
    const layer = { paint, by: 0, leaving: false, until: seconds };
    layers.push(layer);
    return () => {
      layer.leaving = true;
    };
  };
  let lights = new Float32Array();
  let cells = [];
  let across = 0;
  let state;
  let turn = 0;
  let stay = 0;
  let level = 0;
  let owed = 0;
  let last = 0;
  let ink = "";
  let alarm = "";
  let looked = 0;
  let aware = true;
  let pointer = false;
  const aim = { x: 0, y: 0 };
  const draw = (now) => {
    if (typeof document !== "undefined" && document.hidden) {
      last = now;
      return;
    }
    const still = reducedMotion();
    if (still && now - last < 80) return;
    const dt = Math.min(0.1, last ? (now - last) / 1e3 : 0.016);
    last = now;
    const width = canvas.clientWidth;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const px = Math.round(width * ratio);
    if (!px) return;
    if (canvas.width !== px || canvas.height !== px) canvas.width = canvas.height = px;
    const reading = read();
    aware = reading.aware !== false;
    if (!still) frame.t += dt;
    const n = reading.across === void 0 ? orbAcross(width) : clamp(Math.round(reading.across), 5, 81) | 1;
    if (n !== across) {
      across = n;
      cells = squares(n);
      lights = new Float32Array(cells.length);
    }
    const own = reading.moves?.[reading.state] ?? orbStates[reading.state];
    if (reading.state !== state) {
      state = reading.state;
      frame.since = 0;
      stay = 0;
      turn = Math.floor(Math.random() * own.length);
    }
    frame.since += dt;
    stay += dt;
    if (stay > (reading.hold ?? 7) && (!VOICED.has(state) || level < 0.08)) {
      turn += 1;
      stay = 0;
    }
    const wanted = reading.move ?? (state === "working" && reading.progress !== void 0 && !reading.moves?.working ? "fill" : own[turn % Math.max(1, own.length)] ?? "drift");
    const move = typeof wanted === "function" ? wanted : orbMoves[wanted] ?? orbMoves.drift;
    if (!shown.size) shown.set(move, 1);
    else if (!shown.has(move)) shown.set(move, 0);
    const ease = 1 - Math.exp(-dt * (frame.since < 1.2 ? 6 : 2.2));
    let sum = 0;
    let facing = 0;
    for (const [each, weight] of shown) {
      const next = weight + ((each === move ? 1 : 0) - weight) * ease;
      if (each !== move && next < 4e-3) {
        shown.delete(each);
        continue;
      }
      shown.set(each, next);
      sum += next;
      if (FACING.has(each)) facing += next;
    }
    const heard = VOICED.has(state) ? clamp(reading.level ?? 0) : 0;
    level += (heard - level) * (1 - Math.exp(-dt * (heard > level ? 26 : 9)));
    for (owed += dt * 60; owed >= 1; owed -= 1) {
      voice.copyWithin(1, 0);
      voice[0] = still ? level * 0.5 : level;
    }
    const round = frame.t * 0.32 - 1;
    const lx = Math.cos(round) * 0.5 * (1 - 0.55 * facing);
    const ly = Math.sin(round * 0.83 + 0.6) * 0.42 * (1 - 0.55 * facing) - 0.06;
    const { near } = frame;
    const come = 1 - Math.exp(-dt * 7);
    near.by += ((pointer && aware && !still ? 1 : 0) - near.by) * (1 - Math.exp(-dt * 5));
    near.x += (aim.x - near.x) * come;
    near.y += (aim.y - near.y) * come;
    frame.waves.clear();
    frame.progress = reading.progress === void 0 ? void 0 : clamp(reading.progress);
    frame.seed = orbSeed(reading.seed);
    frame.order = 5 + Math.floor(frame.seed * 1.31) % 5;
    for (let i = playing.length - 1; i >= 0; i -= 1) {
      playing[i].at += dt;
      if (playing[i].at > orbMoments[playing[i].name][0]) playing.splice(i, 1);
    }
    if (now - looked > 250) {
      looked = now;
      const style = getComputedStyle(canvas);
      ink = style.color;
      alarm = style.getPropertyValue("--error").trim() || ink;
    }
    const colors = reading.colors?.length ? reading.colors : void 0;
    for (let i = layers.length - 1; i >= 0; i -= 1) {
      const layer = layers[i];
      layer.until -= dt;
      if (layer.until <= 0) layer.leaving = true;
      layer.by = clamp(layer.by + (layer.leaving ? -dt : dt) * 3.2);
      if (layer.leaving && layer.by === 0) layers.splice(i, 1);
    }
    const palette = [ink, alarm, ...colors ?? []];
    const numbered = /* @__PURE__ */ new Map();
    const numberOf = (color) => {
      let at = numbered.get(color);
      if (at === void 0) {
        at = palette.push(color) - 1;
        numbered.set(color, at);
      }
      return at;
    };
    const radius = width / 2;
    const unit = radius * 0.985;
    const gap = unit / ((n - 1) / 2 + 0.35);
    const kinds = /* @__PURE__ */ new Map();
    for (let index = 0; index < cells.length; index += 1) {
      const cell = cells[index];
      const off = Math.hypot(cell.x - lx, cell.y - ly);
      cell.far = Math.min(1, off / 1.6);
      cell.light = Math.exp(-off * off * 1.6);
      frame.alarm = false;
      let light = 0;
      for (const [each, weight] of shown) light += weight / sum * each(cell, frame);
      const red = frame.alarm;
      if (near.by > 0.01) light += 0.24 * near.by * bell(Math.hypot(cell.x - near.x, cell.y - near.y), 0.333);
      let once = 0;
      for (const { name, at: at2 } of playing) once += orbMoments[name][1](cell, at2, frame);
      light = clamp(light * (1 - 0.35 * Math.min(1, once)) + once);
      let color;
      const over = (pixel, by) => {
        if (pixel === void 0) return;
        const given = typeof pixel === "number" ? { light: pixel, color: void 0 } : pixel;
        light += (clamp(given.light) - light) * by;
        if (by > 0.5) color = given.color;
      };
      if (reading.paint) over(reading.paint(cell, frame, light), 1);
      for (const layer of layers) over(layer.paint(cell, frame, light), smooth(layer.by));
      if (held.size) over(held.get(`${cell.column} ${cell.row}`), 1);
      lights[index] = light;
      const side = gap * (0.2 + 0.58 * Math.sqrt(light)) * cell.edge;
      if (light < 6e-3 || side < 0.3) continue;
      const strength = Math.max(1, Math.round(clamp(0.07 + 1.02 * light ** 0.86) * ALPHAS));
      const colour = color ? numberOf(color) : red ? 1 : colors ? 2 + Math.min(colors.length - 1, Math.floor(clamp(0.5 + 0.42 * (cell.x * 0.8 - cell.y * 0.6)) * colors.length)) : 0;
      const kind = colour * (ALPHAS + 1) + strength;
      const list = kinds.get(kind);
      const at = [cell.x * unit - side / 2, cell.y * unit - side / 2, side];
      if (list) list.push(...at);
      else kinds.set(kind, [...at]);
    }
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.clearRect(0, 0, width, width);
    c.translate(radius, radius);
    for (const [kind, list] of kinds) {
      const colour = Math.floor(kind / (ALPHAS + 1));
      c.globalAlpha = kind % (ALPHAS + 1) / ALPHAS;
      c.fillStyle = palette[colour];
      c.beginPath();
      for (let i = 0; i < list.length; i += 3) {
        const side = list[i + 2];
        if (side * ratio > 3.4 && c.roundRect) c.roundRect(list[i], list[i + 1], side, side, side * 0.3);
        else c.rect(list[i], list[i + 1], side, side);
      }
      c.fill();
    }
  };
  const place = (event) => {
    const box = canvas.getBoundingClientRect();
    if (!box.width) return;
    aim.x = (event.clientX - box.left) / box.width * 2 - 1;
    aim.y = (event.clientY - box.top) / box.height * 2 - 1;
    pointer = true;
  };
  const leave = () => {
    pointer = false;
  };
  canvas.addEventListener("pointermove", place, { passive: true });
  canvas.addEventListener("pointerdown", place, { passive: true });
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("pointercancel", leave);
  let unsubscribe;
  const seen = (visible) => {
    unsubscribe?.();
    last = 0;
    unsubscribe = visible ? ticker.subscribe(draw) : void 0;
  };
  if (typeof IntersectionObserver === "undefined") seen(true);
  const unwatch = onScreen(canvas, seen);
  const cellAt = (column, row) => cells.find((cell) => cell.column === column && cell.row === row);
  return {
    grid: () => ({ across, cells }),
    cellAt,
    cellFrom: (clientX, clientY) => {
      const box = canvas.getBoundingClientRect();
      if (!box.width || !across) return void 0;
      const gap = box.width * 0.985 / 2 / ((across - 1) / 2 + 0.35);
      const from = (at, start, size) => Math.round((at - start - size / 2) / gap + (across - 1) / 2);
      return cellAt(from(clientX, box.left, box.width), from(clientY, box.top, box.height));
    },
    lights: () => lights,
    set: (column, row, pixel) => {
      if (pixel === null) held.delete(`${column} ${row}`);
      else held.set(`${column} ${row}`, pixel);
    },
    paint: (paint) => add(paint),
    show: (picture, { seconds, color = false, live = false, scale = 0.7, under = 0.25 } = {}) => {
      const read2 = picturePixels(picture, color, scale);
      let seen2;
      let at = -1;
      return add((cell, now, below) => {
        if (!seen2 || seen2.across !== across || live && at !== now.since) {
          seen2 = read2(across);
          at = now.since;
        }
        const pixel = seen2.at(cell.column, cell.row);
        return pixel === void 0 || (typeof pixel === "number" ? pixel : pixel.light) < 0.02 ? below * under : pixel;
      }, seconds);
    },
    clear: () => {
      held.clear();
      layers.forEach((layer) => {
        layer.leaving = true;
      });
    },
    moment: (name) => {
      if (orbMoments[name]) playing.push({ name, at: 0 });
    },
    move: () => {
      let most;
      for (const [each, weight] of shown) if (!most || weight > shown.get(most)) most = each;
      return Object.keys(orbMoves).find((name) => orbMoves[name] === most);
    },
    stop: () => {
      unwatch();
      unsubscribe?.();
      canvas.removeEventListener("pointermove", place);
      canvas.removeEventListener("pointerdown", place);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointercancel", leave);
    }
  };
}

export { createOrb, orbAcross, orbSeed };
//# sourceMappingURL=chunk-33BLFWZG.js.map
//# sourceMappingURL=chunk-33BLFWZG.js.map