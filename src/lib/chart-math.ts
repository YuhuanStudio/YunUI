/**
 * Pure helpers behind the analytics charts (MetricChart, ColumnChart): smoothing, tick generation,
 * gap-aware line runs and nearest-sample lookup. No DOM, so they are unit-tested directly.
 */

export const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/**
 * Exponential moving average, the way Weights & Biases smooths a noisy run: `smoothing` in [0, 1)
 * is the weight of the history (0 = raw). The average restarts after every gap (a null) and is
 * debiased, so the first samples after a gap are not dragged toward zero. Gaps stay gaps.
 */
export function ema(values: readonly (number | null | undefined)[], smoothing: number): (number | null)[] {
  const w = Math.min(0.99, Math.max(0, smoothing));
  const out: (number | null)[] = [];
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

/** 1, 2, 5 x 10^k: the smallest such step that is at least `rough`. */
export function niceStep(rough: number): number {
  if (!isNum(rough) || rough <= 0) return 1;
  const mag = 10 ** Math.floor(Math.log10(rough));
  const f = rough / mag;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * mag;
}

/** Round linear ticks covering [min, max] with about `count` marks. The last tick is >= max. */
export function linearTicks(min: number, max: number, count = 4): number[] {
  if (!(max > min)) return [min];
  const step = niceStep((max - min) / Math.max(1, count));
  const out: number[] = [];
  for (let v = Math.ceil(min / step - 1e-9) * step, i = 0; v <= max + step * 1e-9 && i < 64; v += step, i++) {
    out.push(Number(v.toPrecision(12)));
  }
  return out;
}

/** Smallest nice maximum (1, 2, 2.5, 5, 10 x 10^k) that is at least `value`. */
export function niceMax(value: number): number {
  if (!isNum(value) || value <= 0) return 1;
  const mag = 10 ** Math.floor(Math.log10(value));
  for (const m of [1, 2, 2.5, 5, 10]) if (value <= m * mag * (1 + 1e-9)) return m * mag;
  return 10 * mag;
}

/** Decade ticks for a log axis: 1, 2, 5 per decade inside [min, max] (both > 0), thinned to `count`. */
export function logTicks(min: number, max: number, count = 5): number[] {
  const lo = Math.max(min, 1e-9);
  const hi = Math.max(max, lo * 1.0001);
  const all: number[] = [];
  for (let e = Math.floor(Math.log10(lo)) - 1; e <= Math.ceil(Math.log10(hi)); e++) {
    for (const m of [1, 2, 5]) {
      const v = m * 10 ** e;
      if (v >= lo * (1 - 1e-9) && v <= hi * (1 + 1e-9)) all.push(Number(v.toPrecision(12)));
    }
  }
  if (all.length <= count) return all;
  // Too many: keep powers of ten only, and thin those if still too many.
  const decades = all.filter((v) => Math.abs(Math.log10(v) - Math.round(Math.log10(v))) < 1e-9);
  const base = decades.length >= 2 ? decades : all;
  const every = Math.ceil(base.length / count);
  return base.filter((_, i) => i % every === 0);
}

const TIME_STEPS_S = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 14400, 21600, 43200, 86400, 172800, 604800];

/** Absolute round times (epoch ms) in [from, to], about `count` of them: a tick stays the same tick while the window slides. */
export function timeTicks(from: number, to: number, count = 4): number[] {
  const span = Math.max(1, to - from);
  const want = span / Math.max(1, count);
  const step = (TIME_STEPS_S.find((s) => s * 1000 >= want) ?? TIME_STEPS_S[TIME_STEPS_S.length - 1]!) * 1000;
  // Align to the local clock so "12:00" is a tick, not a UTC multiple.
  const offset = step >= 3600_000 ? -new Date(from).getTimezoneOffset() * 60_000 : 0;
  const out: number[] = [];
  for (let t = Math.ceil((from + offset) / step) * step - offset, i = 0; t <= to && i < 64; t += step, i++) out.push(t);
  return out;
}

/** 1.2K / 3.4M style label for axis ticks and tight places; exact below 1000. */
export function compact(v: number): string {
  const a = Math.abs(v);
  if (a >= 1e9) return `${trim(v / 1e9)}B`;
  if (a >= 1e6) return `${trim(v / 1e6)}M`;
  if (a >= 1e3) return `${trim(v / 1e3)}K`;
  return trim(v);
}
function trim(v: number): string {
  const s = Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 10 ? v.toFixed(1) : v.toFixed(2);
  return s.includes(".") ? s.replace(/\.?0+$/, "") : s;
}

export interface XY {
  x: number;
  y: number;
}

/**
 * Split a series into drawable runs. A run ends at a null/non-finite value or where two neighbouring
 * x values are further apart than `maxGap`: the line is broken there, never bridged. A run of one
 * point is kept (the chart draws it as a dot).
 */
export function lineRuns(
  xs: readonly number[],
  ys: readonly (number | null)[],
  maxGap: number | undefined,
  toXY: (x: number, y: number) => XY,
): XY[][] {
  const runs: XY[][] = [];
  let run: XY[] = [];
  let prevX: number | null = null;
  for (let i = 0; i < xs.length; i++) {
    const y = ys[i];
    if (!isNum(y)) {
      if (run.length) runs.push(run);
      run = [];
      prevX = null;
      continue;
    }
    if (prevX != null && maxGap != null && xs[i]! - prevX > maxGap) {
      if (run.length) runs.push(run);
      run = [];
    }
    run.push(toXY(xs[i]!, y));
    prevX = xs[i]!;
  }
  if (run.length) runs.push(run);
  return runs;
}

/** Index of the sample nearest to `x` in an ascending array (-1 when empty). */
export function nearestIndex(xs: readonly number[], x: number): number {
  if (!xs.length) return -1;
  let lo = 0;
  let hi = xs.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (xs[mid]! < x) lo = mid + 1;
    else hi = mid;
  }
  if (lo > 0 && Math.abs(xs[lo - 1]! - x) <= Math.abs(xs[lo]! - x)) return lo - 1;
  return lo;
}

/** Index of the first x >= `x` (xs.length when none). */
export function lowerBound(xs: readonly number[], x: number): number {
  let lo = 0;
  let hi = xs.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (xs[mid]! < x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/**
 * A y scale from a value domain to a pixel range. `log` maps through log10 and needs min > 0; values
 * at or below zero clamp to the bottom edge (a log axis cannot show zero, and the chart says so).
 */
export function makeYScale(kind: "linear" | "log", min: number, max: number, top: number, bottom: number): (v: number) => number {
  if (kind === "log") {
    const lo = Math.log10(Math.max(min, 1e-9));
    const hi = Math.log10(Math.max(max, min * 1.0001));
    return (v) => (v <= 0 ? bottom : bottom - ((Math.log10(v) - lo) / (hi - lo || 1)) * (bottom - top));
  }
  const span = max - min || 1;
  return (v) => bottom - ((v - min) / span) * (bottom - top);
}

/**
 * A run no denser than the plot can show: past two points a pixel, each pixel column keeps its first, lowest, highest
 * and last, so the drawn line keeps its peaks and a path is never longer than the chart is wide.
 */
export function thinRun<T extends XY>(run: T[], width: number): T[] {
  if (!(width > 0) || run.length <= width * 2) return run;
  const out: T[] = [];
  for (let i = 0; i < run.length; ) {
    const column = Math.floor(run[i]!.x);
    let low = i, high = i, end = i;
    for (; end < run.length && Math.floor(run[end]!.x) === column; end++) {
      if (run[end]!.y < run[low]!.y) low = end;
      if (run[end]!.y > run[high]!.y) high = end;
    }
    for (const k of [...new Set([i, low, high, end - 1])].sort((a, b) => a - b)) out.push(run[k]!);
    i = end;
  }
  return out;
}
