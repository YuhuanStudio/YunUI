"use client";
// src/lib/chart-math.ts
var isNum = (v) => typeof v === "number" && Number.isFinite(v);
function ema(values, smoothing) {
  const w = Math.min(0.99, Math.max(0, smoothing));
  const out = [];
  let acc = 0;
  let norm = 0;
  for (const v of values) {
    if (!isNum(v)) {
      out.push(null);
      acc = 0;
      norm = 0;
      continue;
    }
    if (w === 0) {
      out.push(v);
      continue;
    }
    acc = acc * w + v * (1 - w);
    norm = norm * w + (1 - w);
    out.push(acc / norm);
  }
  return out;
}
function niceStep(rough) {
  if (!isNum(rough) || rough <= 0) return 1;
  const mag = 10 ** Math.floor(Math.log10(rough));
  const f = rough / mag;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * mag;
}
function linearTicks(min, max, count = 4) {
  if (!(max > min)) return [min];
  const step = niceStep((max - min) / Math.max(1, count));
  const out = [];
  for (let v = Math.ceil(min / step - 1e-9) * step, i = 0; v <= max + step * 1e-9 && i < 64; v += step, i++) {
    out.push(Number(v.toPrecision(12)));
  }
  return out;
}
function niceMax(value) {
  if (!isNum(value) || value <= 0) return 1;
  const mag = 10 ** Math.floor(Math.log10(value));
  for (const m of [1, 2, 2.5, 5, 10]) if (value <= m * mag * (1 + 1e-9)) return m * mag;
  return 10 * mag;
}
function logTicks(min, max, count = 5) {
  const lo = Math.max(min, 1e-9);
  const hi = Math.max(max, lo * 1.0001);
  const all = [];
  for (let e = Math.floor(Math.log10(lo)) - 1; e <= Math.ceil(Math.log10(hi)); e++) {
    for (const m of [1, 2, 5]) {
      const v = m * 10 ** e;
      if (v >= lo * (1 - 1e-9) && v <= hi * (1 + 1e-9)) all.push(Number(v.toPrecision(12)));
    }
  }
  if (all.length <= count) return all;
  const decades = all.filter((v) => Math.abs(Math.log10(v) - Math.round(Math.log10(v))) < 1e-9);
  const base = decades.length >= 2 ? decades : all;
  const every = Math.ceil(base.length / count);
  return base.filter((_, i) => i % every === 0);
}
var TIME_STEPS_S = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 14400, 21600, 43200, 86400, 172800, 604800];
function timeTicks(from, to, count = 4) {
  const span = Math.max(1, to - from);
  const want = span / Math.max(1, count);
  const step = (TIME_STEPS_S.find((s) => s * 1e3 >= want) ?? TIME_STEPS_S[TIME_STEPS_S.length - 1]) * 1e3;
  const offset = step >= 36e5 ? -new Date(from).getTimezoneOffset() * 6e4 : 0;
  const out = [];
  for (let t = Math.ceil((from + offset) / step) * step - offset, i = 0; t <= to && i < 64; t += step, i++) out.push(t);
  return out;
}
function compact(v) {
  const a = Math.abs(v);
  if (a >= 1e9) return `${trim(v / 1e9)}B`;
  if (a >= 1e6) return `${trim(v / 1e6)}M`;
  if (a >= 1e3) return `${trim(v / 1e3)}K`;
  return trim(v);
}
function trim(v) {
  const s = Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 10 ? v.toFixed(1) : v.toFixed(2);
  return s.includes(".") ? s.replace(/\.?0+$/, "") : s;
}
function lineRuns(xs, ys, maxGap, toXY) {
  const runs = [];
  let run = [];
  let prevX = null;
  for (let i = 0; i < xs.length; i++) {
    const y = ys[i];
    if (!isNum(y)) {
      if (run.length) runs.push(run);
      run = [];
      prevX = null;
      continue;
    }
    if (prevX != null && maxGap != null && xs[i] - prevX > maxGap) {
      if (run.length) runs.push(run);
      run = [];
    }
    run.push(toXY(xs[i], y));
    prevX = xs[i];
  }
  if (run.length) runs.push(run);
  return runs;
}
function nearestIndex(xs, x) {
  if (!xs.length) return -1;
  let lo = 0;
  let hi = xs.length - 1;
  while (lo < hi) {
    const mid = lo + hi >> 1;
    if (xs[mid] < x) lo = mid + 1;
    else hi = mid;
  }
  if (lo > 0 && Math.abs(xs[lo - 1] - x) <= Math.abs(xs[lo] - x)) return lo - 1;
  return lo;
}
function lowerBound(xs, x) {
  let lo = 0;
  let hi = xs.length;
  while (lo < hi) {
    const mid = lo + hi >> 1;
    if (xs[mid] < x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
function makeYScale(kind, min, max, top, bottom) {
  if (kind === "log") {
    const lo = Math.log10(Math.max(min, 1e-9));
    const hi = Math.log10(Math.max(max, min * 1.0001));
    return (v) => v <= 0 ? bottom : bottom - (Math.log10(v) - lo) / (hi - lo || 1) * (bottom - top);
  }
  const span = max - min || 1;
  return (v) => bottom - (v - min) / span * (bottom - top);
}
function thinRun(run, width) {
  if (!(width > 0) || run.length <= width * 2) return run;
  const out = [];
  for (let i = 0; i < run.length; ) {
    const column = Math.floor(run[i].x);
    let low = i, high = i, end = i;
    for (; end < run.length && Math.floor(run[end].x) === column; end++) {
      if (run[end].y < run[low].y) low = end;
      if (run[end].y > run[high].y) high = end;
    }
    for (const k of [.../* @__PURE__ */ new Set([i, low, high, end - 1])].sort((a, b) => a - b)) out.push(run[k]);
    i = end;
  }
  return out;
}

export { compact, ema, isNum, lineRuns, linearTicks, logTicks, lowerBound, makeYScale, nearestIndex, niceMax, niceStep, thinRun, timeTicks };
//# sourceMappingURL=chunk-47BHZ46V.js.map
//# sourceMappingURL=chunk-47BHZ46V.js.map