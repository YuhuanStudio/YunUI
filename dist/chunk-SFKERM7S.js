"use client";
// src/voice/orb-field.ts
var TAU = Math.PI * 2;
var clamp = (x, min = 0, max = 1) => Math.max(min, Math.min(max, x));
var smooth = (x) => {
  const v = clamp(x);
  return v * v * (3 - 2 * v);
};
var fract = (x) => x - Math.floor(x);
var bell = (x, width) => Math.exp(-(x * x) / (width * width));
var ridge = (x, width) => 1 / (1 + (x / width) ** 2);
var grain = (x, y) => fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);
var weather = (x, y, t) => Math.sin(x * 2.1 + t * 0.7 + 1.6 * Math.sin(y * 1.7 - t * 0.43)) + Math.sin(y * 2.6 - t * 0.55 + 1.4 * Math.sin(1 + t * 0.37)) + Math.sin(1.3 + t * 0.49 + 1.5 * Math.sin(x * 1.5 - t * 0.31));
var water = (cell, t, scale) => {
  const a = weather(cell.x * scale, cell.y * scale, t);
  const b = weather(cell.y * scale + 3.1, cell.x * scale - 1.7, t * 0.83 + 5);
  return (1 / (1 + 3.1 * Math.abs(a) + 0.34 * b * b)) ** 1.25;
};
var STEP = 0.05;
var means;
var mean = (x) => {
  if (!means) {
    means = new Float32Array(640);
    for (let i = 0; i < means.length; i += 1) {
      let sum = 0;
      for (let j = 0; j < 24; j += 1) sum += Math.cos(i * STEP * Math.cos((j + 0.5) * Math.PI / 48));
      means[i] = sum / 24;
    }
  }
  return means[Math.min(means.length - 1, Math.round(x / STEP))];
};
function crystal(cell, frame, scale, speed, { turn = 0, loose = 0, phase = 0, fine } = {}) {
  const { t, seed, order, near } = frame;
  const key = `${speed} ${turn} ${loose}`;
  let waves = frame.waves.get(key);
  if (!waves) {
    waves = new Float32Array(order * 5);
    const spin = turn + seed * 1.7 + t * 0.05;
    for (let j = 0; j < order; j += 1) {
      const a2 = spin + j * TAU / order;
      const b2 = a2 + Math.PI / order;
      waves.set([Math.cos(a2), Math.sin(a2), Math.cos(b2), Math.sin(b2), loose * (TAU * grain(j + 9, seed) + t * speed * (grain(j, seed) - 0.5) * 2)], j * 5);
    }
    frame.waves.set(key, waves);
  }
  let x = cell.x - 0.07 * Math.sin(t * 0.23 + seed);
  let y = cell.y - 0.07 * Math.cos(t * 0.19 + seed * 2);
  if (near.by > 0.01) {
    const dx = x - near.x;
    const dy = y - near.y;
    const pull = 0.42 * near.by * Math.exp(-(dx * dx + dy * dy) * 4);
    x -= dx * pull;
    y -= dy * pull;
  }
  const finer = scale * 1.32;
  const at = t * speed + seed * 3;
  const wide = at + phase;
  const small = -at * 0.7 - phase;
  let a = 0;
  let b = 0;
  for (let j = 0; j < waves.length; j += 5) {
    a += Math.cos(scale * (x * waves[j] + y * waves[j + 1]) + wide + waves[j + 4]);
    b += Math.cos(finer * (x * waves[j + 2] + y * waves[j + 3]) + small - waves[j + 4]);
  }
  const d = Math.hypot(x, y);
  a = a / order - 0.88 * Math.cos(wide) * mean(scale * d);
  b = b / order - 0.88 * Math.cos(small) * mean(finer * d);
  const mix = fine ?? 0.5 + 0.3 * Math.sin(t * 0.17 + seed);
  return (a * (1 - mix) + b * mix) * (2.5 + 0.12 * order);
}
var lit = (value, sharp) => clamp(0.46 + 0.6 * value) ** sharp;

export { TAU, bell, clamp, crystal, fract, grain, lit, ridge, smooth, water, weather };
//# sourceMappingURL=chunk-SFKERM7S.js.map
//# sourceMappingURL=chunk-SFKERM7S.js.map