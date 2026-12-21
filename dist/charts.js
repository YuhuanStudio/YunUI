"use client";
import { useMetricGroup, monotonePath } from './chunk-AVXIR7ZQ.js';
export { MetricChartGroup, SparklineTip, useMetricGroup } from './chunk-AVXIR7ZQ.js';
import { Modal } from './chunk-K5ATTQT7.js';
import './chunk-GSE44BC6.js';
import './chunk-GXUE57DC.js';
import './chunk-GWD5W5F5.js';
import { cn } from './chunk-VSS7ASN2.js';
import { useMemo, useState, useId, useRef, useLayoutEffect, useCallback } from 'react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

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
var DEFAULT_LABELS = {
  legend: "Series",
  reset: "Reset zoom",
  expand: "Expand",
  smooth: "Smoothing",
  logScale: "Log scale",
  linearScale: "Linear scale",
  zoomHint: "Drag to zoom, double-click to reset",
  empty: "No data",
  collecting: (have, need) => `Collecting samples (${have}/${need})`,
  missing: "\u2014",
  raw: "raw",
  noData: "No data at this time",
  keyboardHint: "Use left and right arrow keys, Home or End to read values; Escape clears.",
  isolateHint: "Click to isolate, Shift-click to hide",
  zoomed: "Zoomed",
  close: "Close"
};
var SLOTS = 8;
var colorOf = (s, i) => s.color ?? (s.muted ? "var(--chart-muted)" : `var(--chart-${i % SLOTS + 1})`);
var BAND_COLOR = { warning: "var(--warning)", error: "var(--error)", info: "var(--info)" };
var MIN_ZOOM_PX = 8;
var keyStyle = (color, dashed, muted) => ({
  height: muted ? 2 : 3,
  background: dashed ? `repeating-linear-gradient(90deg, ${color} 0 4px, transparent 4px 7px)` : color
});
var defaultFormat = (v) => compact(v);
function useFrozen(value, frozen) {
  const held = useRef(value);
  if (!frozen) held.current = value;
  return held.current;
}
function useWidth(ref) {
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const next = Math.floor(el.getBoundingClientRect().width);
      if (next > 0) setW((c) => c === next ? c : next);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}
var reduced = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function MetricChart(props) {
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...props.labels }), [props.labels]);
  const [expanded, setExpanded] = useState(false);
  const tools = props.tools ?? {};
  const body = /* @__PURE__ */ jsx(MetricChartBody, { ...props, labels, onExpand: tools.expand ? () => setExpanded(true) : void 0 });
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    body,
    expanded && /* @__PURE__ */ jsx(Modal, { isOpen: true, onClose: () => setExpanded(false), title: props.expandTitle ?? props.ariaLabel, size: "6xl", children: /* @__PURE__ */ jsx(
      MetricChartBody,
      {
        ...props,
        labels,
        height: Math.max(320, Math.min(560, typeof window === "undefined" ? 420 : Math.round(window.innerHeight * 0.55))),
        tools: { ...tools, expand: false },
        expandedView: true
      }
    ) })
  ] });
}
function MetricChartBody({
  data,
  series,
  ariaLabel,
  height = 180,
  formatX = (x) => String(x),
  formatXFull,
  formatY = defaultFormat,
  maxGap,
  xDomain,
  live = false,
  xTicks,
  yMax,
  scale: scaleProp,
  onScaleChange,
  smoothing = 0.6,
  smoothed = false,
  markers,
  bands,
  tools,
  area,
  minSamples = 0,
  showLegend,
  labels,
  className,
  onExpand,
  expandedView = false
}) {
  const uid = useId().replace(/:/g, "");
  const group = useMetricGroup();
  const boxRef = useRef(null);
  const width = useWidth(boxRef) || 640;
  const [ownHover, setOwnHover] = useState(null);
  const [ownZoom, setOwnZoom] = useState(null);
  const hoverX = group ? group.hoverX : ownHover;
  const setHoverX = group ? group.setHoverX : setOwnHover;
  const zoom = group ? group.zoom : ownZoom;
  const setZoom = group ? group.setZoom : setOwnZoom;
  const [ownScale, setOwnScale] = useState("linear");
  const scaleKind = scaleProp ?? ownScale;
  const [smoothOn, setSmoothOn] = useState(smoothed);
  const [hidden, setHidden] = useState(() => /* @__PURE__ */ new Set());
  const [isolated, setIsolated] = useState(null);
  const [legendHover, setLegendHover] = useState(null);
  const [pointerKey, setPointerKey] = useState(null);
  const [drag, setDrag] = useState(null);
  const dragRef = useRef(null);
  const frozen = hoverX != null;
  const dataF = useFrozen(data, frozen);
  const domainF = useFrozen(xDomain, frozen);
  const yMaxF = useFrozen(yMax, frozen);
  const zoomed = zoom != null;
  const defs = useMemo(() => {
    const seen = /* @__PURE__ */ new Set();
    return series.filter((s) => s.key && !seen.has(s.key) && (seen.add(s.key), true));
  }, [series]);
  const shown = useMemo(() => defs.filter((s) => isolated ? s.key === isolated : !hidden.has(s.key)), [defs, hidden, isolated]);
  const smoothW = smoothOn ? smoothing : 0;
  const pts = useMemo(() => {
    const a = dataF.filter((p) => isNum(p.x)).slice();
    a.sort((p, q) => p.x - q.x);
    const out = [];
    for (const p of a) {
      if (out.length && out[out.length - 1].x === p.x) out[out.length - 1] = p;
      else out.push(p);
    }
    return out;
  }, [dataF]);
  const xs = useMemo(() => pts.map((p) => p.x), [pts]);
  const cols = useMemo(() => {
    const raw = {};
    const sm = {};
    for (const s of defs) {
      const v = pts.map((p) => isNum(p.values[s.key]) ? p.values[s.key] : null);
      raw[s.key] = v;
      sm[s.key] = smoothW > 0 && !s.raw ? ema(v, smoothW) : v;
    }
    return { raw, sm };
  }, [defs, pts, smoothW]);
  const stepMs = useMemo(() => {
    if (xs.length < 3) return 0;
    const d = [];
    for (let i = 1; i < xs.length; i++) d.push(xs[i] - xs[i - 1]);
    d.sort((a, b) => a - b);
    return d[d.length >> 1];
  }, [xs]);
  const gapLimit = maxGap == null ? void 0 : Math.max(maxGap, stepMs * 2.5);
  const newestAt = xs.length ? xs[xs.length - 1] : 0;
  const base = zoom ?? domainF ?? (xs.length ? [xs[0], xs[xs.length - 1]] : [0, 1]);
  const x0 = base[0];
  const x1 = base[1] > base[0] ? base[1] : base[0] + 1;
  const span = x1 - x0;
  const sliding = live && !zoomed && !!domainF;
  const i0 = Math.max(0, lowerBound(xs, x0) - 1);
  const i1 = Math.min(xs.length, lowerBound(xs, x1 + 1) + 1);
  let dataMax = 0;
  let dataMinPos = Infinity;
  let any = 0;
  for (const s of shown) {
    const col = cols.sm[s.key];
    const hi = s.band ? pts.map((p) => p.values[s.band.hi]) : null;
    for (let i = i0; i < i1; i++) {
      const vs = [col[i], hi ? hi[i] : null];
      for (const v of vs) {
        if (!isNum(v)) continue;
        any++;
        if (v > dataMax) dataMax = v;
        if (v > 0 && v < dataMinPos) dataMinPos = v;
      }
      const r = cols.raw[s.key][i];
      if (isNum(r) && r > dataMax && smoothW === 0) dataMax = r;
    }
  }
  for (const s of shown) {
    if (smoothW > 0 && !s.raw) for (let i = i0; i < i1; i++) {
      const r = cols.raw[s.key][i];
      if (isNum(r) && r > dataMax) dataMax = r;
    }
  }
  const useLog = scaleKind === "log" && isFinite(dataMinPos);
  const yTopLin = Math.max(zoomed ? 0 : yMaxF ?? 0, niceMax(dataMax * 1.04 || 1));
  let yTop = yTopLin;
  let yMin = 0;
  let yTicks;
  if (useLog) {
    const topTicks = logTicks(1e-6, Math.max(dataMax * 1.2, 2), 100);
    yTop = topTicks.find((t) => t >= dataMax) ?? niceMax(dataMax);
    const lowTicks = logTicks(1e-6, dataMinPos, 100);
    yMin = [...lowTicks].reverse().find((t) => t <= dataMinPos) ?? dataMinPos / 2;
    if (yTop <= yMin * 1.5) yTop = yMin * 10;
    yTicks = logTicks(yMin, yTop, Math.max(2, Math.floor((height - 30) / 34)));
  } else {
    yTicks = linearTicks(0, yTop, Math.max(2, Math.min(4, Math.floor((height - 30) / 36))));
  }
  const yLabels = yTicks.map(formatY);
  const left = Math.max(28, Math.ceil(Math.max(...yLabels.map((l) => l.length), 1) * 6.4) + 12);
  const M2 = { top: 8, right: 10, bottom: 22, left };
  const plotW = Math.max(40, width - M2.left - M2.right);
  const plotH = Math.max(40, height - M2.top - M2.bottom);
  const xPx = (x) => (x - x0) / span * plotW;
  const yScale = makeYScale(useLog ? "log" : "linear", yMin, yTop, 0, plotH);
  const slideNow = useRef(0);
  useLayoutEffect(() => {
    const root = boxRef.current;
    if (!root) return;
    const apply = (px) => {
      slideNow.current = px;
      root.style.setProperty("--live-shift", px.toFixed(2));
    };
    if (!sliding || frozen || reduced() || !newestAt) {
      if (!frozen) apply(0);
      return;
    }
    let id = 0;
    const frame = () => {
      const px = Math.min(plotW, Math.max(0, (Date.now() - newestAt) / span * plotW));
      apply(px);
      id = requestAnimationFrame(frame);
    };
    frame();
    return () => cancelAnimationFrame(id);
  }, [sliding, frozen, newestAt, span, plotW]);
  const toXY = useCallback((x, y) => ({ x: xPx(x), y: yScale(y) }), [x0, span, plotW, plotH, useLog, yMin, yTop]);
  const focusKey = legendHover ?? pointerKey;
  const wantArea = area ?? shown.length === 1;
  const collecting = minSamples > 0 && pts.filter((p) => shown.some((s) => isNum(p.values[s.key]))).length < minSamples;
  const layer = useMemo(() => {
    const out = [];
    shown.forEach((s) => {
      const idx = defs.indexOf(s);
      const color = colorOf(s, idx);
      const dim = focusKey != null && focusKey !== s.key ? 0.28 : 1;
      const clean = (arr) => useLog ? arr.map((v) => isNum(v) && v > 0 ? v : null) : arr;
      const smooth = clean(cols.sm[s.key]);
      const raw = clean(cols.raw[s.key]);
      const runs = lineRuns(xs, smooth, gapLimit, toXY);
      const rawRuns = smoothW > 0 && !s.raw ? lineRuns(xs, raw, gapLimit, toXY) : null;
      if (collecting) {
        out.push(
          /* @__PURE__ */ jsx("g", { opacity: dim, children: runs.flat().map((p, i) => /* @__PURE__ */ jsx("circle", { cx: p.x, cy: p.y, r: 2, fill: color }, i)) }, s.key)
        );
        return;
      }
      if (s.band) {
        const lo = clean(pts.map((p) => isNum(p.values[s.band.lo]) ? p.values[s.band.lo] : null));
        const hi = clean(pts.map((p) => isNum(p.values[s.band.hi]) ? p.values[s.band.hi] : null));
        const hiRuns = lineRuns(xs, hi, gapLimit, toXY);
        const loRuns = lineRuns(xs, lo, gapLimit, toXY);
        hiRuns.forEach((hr, k) => {
          const lr = loRuns[k];
          if (!lr || hr.length < 2 || hr.length !== lr.length) return;
          const d = `${monotonePath(hr)} L${lr[lr.length - 1].x.toFixed(2)},${lr[lr.length - 1].y.toFixed(2)} ${monotonePath([...lr].reverse()).replace(/^M/, "L")} Z`;
          out.push(/* @__PURE__ */ jsx("path", { d, fill: color, opacity: 0.12 * dim, stroke: "none" }, `${s.key}-band-${k}`));
        });
      }
      if (wantArea && !s.band) {
        runs.forEach((r, k) => {
          if (r.length < 2) return;
          const d = `${monotonePath(r)} L${r[r.length - 1].x.toFixed(2)},${plotH} L${r[0].x.toFixed(2)},${plotH} Z`;
          out.push(/* @__PURE__ */ jsx("path", { d, fill: `url(#${uid}-a-${idx})`, stroke: "none", opacity: dim }, `${s.key}-area-${k}`));
        });
      }
      rawRuns?.forEach((r, k) => {
        if (r.length < 2) return;
        out.push(/* @__PURE__ */ jsx("path", { d: monotonePath(r), fill: "none", stroke: color, strokeWidth: 1, opacity: 0.22 * dim, strokeLinejoin: "round", strokeLinecap: "round" }, `${s.key}-raw-${k}`));
      });
      runs.forEach((r, k) => {
        if (r.length === 1) {
          out.push(/* @__PURE__ */ jsx("circle", { cx: r[0].x, cy: r[0].y, r: 2.5, fill: color, opacity: dim }, `${s.key}-pt-${k}`));
          return;
        }
        out.push(
          /* @__PURE__ */ jsx(
            "path",
            {
              d: monotonePath(r),
              fill: "none",
              stroke: color,
              strokeWidth: s.muted ? 1.5 : 2,
              strokeDasharray: s.dashed ? "5 4" : void 0,
              strokeLinejoin: "round",
              strokeLinecap: "round",
              opacity: dim
            },
            `${s.key}-${k}`
          )
        );
      });
    });
    return out;
  }, [shown, defs, cols, xs, pts, gapLimit, toXY, smoothW, focusKey, useLog, wantArea, plotH, uid, collecting]);
  const ticks = useMemo(() => {
    const raw = xTicks ?? timeTicks(x0, x1, Math.max(2, Math.floor(plotW / 110)));
    return raw.filter((t) => t >= x0 && t <= x1).filter((t) => xPx(t) > 22 && xPx(t) < plotW - 22);
  }, [xTicks, x0, x1, plotW]);
  const hoverIdx = hoverX != null && xs.length ? nearestIndex(xs, hoverX) : -1;
  const median = useMemo(() => {
    if (xs.length < 3) return Infinity;
    const d = [];
    for (let i = 1; i < xs.length; i++) d.push(xs[i] - xs[i - 1]);
    d.sort((a, b) => a - b);
    return d[d.length >> 1];
  }, [xs]);
  const hoverValid = hoverIdx >= 0 && Math.abs(xs[hoverIdx] - (hoverX ?? 0)) <= Math.max(maxGap ?? 0, median * 3, span / 40) && xs[hoverIdx] >= x0 && xs[hoverIdx] <= x1;
  const hx = hoverValid ? xPx(xs[hoverIdx]) - slideNow.current : null;
  const rows = useMemo(() => {
    if (!hoverValid) return [];
    const r = shown.map((s) => ({
      key: s.key,
      label: s.label,
      color: colorOf(s, defs.indexOf(s)),
      value: cols.sm[s.key][hoverIdx] ?? null,
      raw: cols.raw[s.key][hoverIdx] ?? null,
      muted: !!s.muted,
      dashed: !!s.dashed
    }));
    r.sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity));
    return r;
  }, [hoverValid, shown, defs, cols, hoverIdx]);
  const nearestMarker = hoverValid ? markers?.find((m) => Math.abs(xPx(m.x) - xPx(xs[hoverIdx])) <= 6) : void 0;
  const svgRef = useRef(null);
  const timeAt = (clientX) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return x0;
    const px = clientX - rect.left - M2.left + slideNow.current;
    return x0 + Math.min(plotW, Math.max(0, px)) / plotW * span;
  };
  const onMove = (e) => {
    if (dragRef.current) {
      setDrag({ a: dragRef.current.a, b: timeAt(e.clientX) });
      return;
    }
    const t = timeAt(e.clientX);
    setHoverX(t);
    const rect = svgRef.current?.getBoundingClientRect();
    if (rect && shown.length > 1) {
      const i = nearestIndex(xs, t);
      const py = e.clientY - rect.top - M2.top;
      let best = null;
      let bestD = 22;
      for (const s of shown) {
        const v = cols.sm[s.key][i];
        if (!isNum(v) || useLog && v <= 0) continue;
        const dy = Math.abs(yScale(v) - py);
        if (dy < bestD) {
          bestD = dy;
          best = s.key;
        }
      }
      setPointerKey(best);
    }
  };
  const onDown = (e) => {
    if (e.pointerType === "touch" || e.button !== 0) return;
    const t = timeAt(e.clientX);
    dragRef.current = { a: t, id: e.pointerId };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onUp = (e) => {
    const d = dragRef.current;
    dragRef.current = null;
    setDrag(null);
    if (!d) return;
    const t = timeAt(e.clientX);
    if (Math.abs((t - d.a) / span * plotW) >= MIN_ZOOM_PX) setZoom([Math.min(d.a, t), Math.max(d.a, t)]);
  };
  const leave = () => {
    if (dragRef.current) return;
    setHoverX(null);
    setPointerKey(null);
  };
  const onKey = (e) => {
    if (!xs.length) return;
    const cur = hoverIdx >= 0 ? hoverIdx : xs.length - 1;
    let next = cur;
    if (e.key === "ArrowLeft") next = Math.max(0, cur - 1);
    else if (e.key === "ArrowRight") next = Math.min(xs.length - 1, cur + 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = xs.length - 1;
    else if (e.key === "Escape") {
      setHoverX(null);
      return;
    } else return;
    e.preventDefault();
    setHoverX(xs[next]);
  };
  const toggleLegend = (key, additive) => {
    if (additive) {
      setIsolated(null);
      setHidden((h) => {
        const n = new Set(h);
        if (n.has(key)) n.delete(key);
        else if (defs.length - n.size > 1) n.add(key);
        return n;
      });
    } else {
      setHidden(/* @__PURE__ */ new Set());
      setIsolated((cur) => cur === key ? null : key);
    }
  };
  const hasLegend = showLegend ?? defs.length > 1;
  const hasTools = !!(tools?.smooth || tools?.log || onExpand || zoomed);
  const empty = !any;
  const fmtFull = formatXFull ?? formatX;
  const flip = hx != null && hx > plotW * 0.55;
  const hoverLabel = hoverValid ? `${fmtFull(xs[hoverIdx])}: ${rows.map((r) => `${r.label} ${r.value == null ? labels.missing : formatY(r.value)}`).join(", ")}` : "";
  return /* @__PURE__ */ jsxs("div", { className: cn("yunui-metric", className), "data-yunui": "metric-chart", "data-live": sliding || void 0, ref: boxRef, children: [
    (hasLegend || hasTools) && /* @__PURE__ */ jsxs("div", { className: "yunui-metric-head", children: [
      hasLegend ? /* @__PURE__ */ jsx("ul", { className: "yunui-metric-legend", "aria-label": labels.legend, children: defs.map((s, i) => {
        const off = isolated ? isolated !== s.key : hidden.has(s.key);
        return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            className: "yunui-metric-legend-item",
            "aria-pressed": !off,
            title: labels.isolateHint,
            "data-off": off || void 0,
            onPointerEnter: () => setLegendHover(s.key),
            onPointerLeave: () => setLegendHover(null),
            onFocus: () => setLegendHover(s.key),
            onBlur: () => setLegendHover(null),
            onClick: (e) => toggleLegend(s.key, e.shiftKey || e.altKey || e.metaKey),
            children: [
              /* @__PURE__ */ jsx("span", { className: "yunui-metric-key", style: keyStyle(colorOf(s, i), s.dashed, s.muted), "aria-hidden": true }),
              s.label
            ]
          }
        ) }, s.key);
      }) }) : /* @__PURE__ */ jsx("span", {}),
      hasTools && /* @__PURE__ */ jsxs("div", { className: "yunui-metric-tools", role: "toolbar", "aria-label": ariaLabel, children: [
        zoomed && /* @__PURE__ */ jsx("button", { type: "button", className: "yunui-metric-tool yunui-metric-tool-text", onClick: () => setZoom(null), children: labels.reset }),
        tools?.smooth && /* @__PURE__ */ jsx("button", { type: "button", className: "yunui-metric-tool", "aria-pressed": smoothOn, "aria-label": labels.smooth, title: labels.smooth, onClick: () => setSmoothOn((v) => !v), children: /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 16 16", width: "14", height: "14", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", "aria-hidden": true, children: [
          /* @__PURE__ */ jsx("path", { d: "M1.5 9c1.2-3 2.3 1 3.5-2s2.3 1 3.5-2 2.3 1 3.5-1 1.5 0 2.5-1", opacity: ".4" }),
          /* @__PURE__ */ jsx("path", { d: "M1.5 11c3-4 5.5 0 7-3s4 1 6-3" })
        ] }) }),
        tools?.log && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: "yunui-metric-tool yunui-metric-tool-text",
            "aria-pressed": scaleKind === "log",
            "aria-label": scaleKind === "log" ? labels.linearScale : labels.logScale,
            title: scaleKind === "log" ? labels.linearScale : labels.logScale,
            onClick: () => {
              const next = scaleKind === "log" ? "linear" : "log";
              onScaleChange ? onScaleChange(next) : setOwnScale(next);
            },
            children: "log"
          }
        ),
        onExpand && /* @__PURE__ */ jsx("button", { type: "button", className: "yunui-metric-tool", "aria-label": labels.expand, title: labels.expand, onClick: onExpand, children: /* @__PURE__ */ jsx("svg", { viewBox: "0 0 16 16", width: "14", height: "14", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, children: /* @__PURE__ */ jsx("path", { d: "M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5l-4.5 4.5M2.5 13.5 7 9" }) }) })
      ] })
    ] }),
    /* @__PURE__ */ jsxs(
      "div",
      {
        className: "yunui-metric-plot",
        style: { height, touchAction: "pan-y" },
        role: "group",
        "aria-label": ariaLabel,
        "aria-describedby": `${uid}-hint`,
        tabIndex: 0,
        onKeyDown: onKey,
        onBlur: () => hoverX != null && setHoverX(null),
        "data-testid": "metric-plot",
        children: [
          /* @__PURE__ */ jsxs("svg", { ref: svgRef, width, height, role: "img", "aria-label": ariaLabel, style: { display: "block", overflow: "visible" }, children: [
            /* @__PURE__ */ jsxs("defs", { children: [
              /* @__PURE__ */ jsx("clipPath", { id: `${uid}-c`, children: /* @__PURE__ */ jsx("rect", { x: 0, y: -5, width: plotW + 6, height: plotH + 10 }) }),
              /* @__PURE__ */ jsx("clipPath", { id: `${uid}-cx`, children: /* @__PURE__ */ jsx("rect", { x: 0, y: plotH, width: plotW, height: M2.bottom }) }),
              defs.map((s, i) => /* @__PURE__ */ jsxs("linearGradient", { id: `${uid}-a-${i}`, x1: "0", y1: "0", x2: "0", y2: "1", children: [
                /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: colorOf(s, i), stopOpacity: "0.16" }),
                /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: colorOf(s, i), stopOpacity: "0.02" })
              ] }, s.key))
            ] }),
            /* @__PURE__ */ jsxs("g", { transform: `translate(${M2.left},${M2.top})`, children: [
              bands?.map((b, i) => {
                const ya = Math.max(0, Math.min(plotH, yScale(Math.max(b.from, b.to))));
                const yb = Math.max(0, Math.min(plotH, yScale(Math.min(b.from, b.to))));
                if (yb - ya < 0.5) return null;
                return /* @__PURE__ */ jsxs("g", { "data-band": b.tone, children: [
                  /* @__PURE__ */ jsx("rect", { x: 0, y: ya, width: plotW, height: yb - ya, fill: BAND_COLOR[b.tone], opacity: 0.09 }),
                  b.label && yb - ya > 12 && /* @__PURE__ */ jsx("text", { x: plotW - 4, y: ya + 11, textAnchor: "end", fontSize: 10, fill: "var(--chart-ink)", opacity: 0.8, children: b.label })
                ] }, i);
              }),
              yTicks.map((t, i) => /* @__PURE__ */ jsxs("g", { children: [
                /* @__PURE__ */ jsx("line", { x1: 0, x2: plotW, y1: yScale(t), y2: yScale(t), stroke: i === 0 ? "var(--chart-axis)" : "var(--chart-grid)", strokeWidth: 1, shapeRendering: "crispEdges" }),
                /* @__PURE__ */ jsx("text", { x: -8, y: yScale(t), textAnchor: "end", dominantBaseline: "middle", fontSize: 11, fill: "var(--chart-ink)", style: { fontVariantNumeric: "tabular-nums" }, "data-axis": "y", children: yLabels[i] })
              ] }, t)),
              /* @__PURE__ */ jsx("g", { clipPath: `url(#${uid}-cx)`, children: /* @__PURE__ */ jsx("g", { "data-live-axis": true, children: ticks.map((t) => /* @__PURE__ */ jsx("text", { x: xPx(t), y: plotH + 15, textAnchor: "middle", fontSize: 11, fill: "var(--chart-ink)", style: { fontVariantNumeric: "tabular-nums" }, "data-axis": "x", children: formatX(t) }, t)) }) }),
              /* @__PURE__ */ jsx("g", { clipPath: `url(#${uid}-c)`, children: /* @__PURE__ */ jsxs("g", { "data-live-layer": true, children: [
                markers?.map(
                  (m, i) => m.x >= x0 && m.x <= x1 ? /* @__PURE__ */ jsxs("g", { "data-marker": m.kind ?? "event", children: [
                    /* @__PURE__ */ jsx("line", { x1: xPx(m.x), x2: xPx(m.x), y1: 0, y2: plotH, stroke: "var(--chart-marker)", strokeWidth: 1, shapeRendering: "crispEdges" }),
                    /* @__PURE__ */ jsx("circle", { cx: xPx(m.x), cy: 3, r: 2.5, fill: "var(--chart-marker)" })
                  ] }, `m${i}`) : null
                ),
                layer,
                !hoverValid && !collecting && shown.map((s) => {
                  const col = cols.sm[s.key];
                  for (let i = col.length - 1; i >= 0; i--) {
                    const v = col[i];
                    if (isNum(v) && (!useLog || v > 0)) {
                      if (xs[i] < x0 || xs[i] > x1) return null;
                      if (gapLimit != null && xs[xs.length - 1] - xs[i] > gapLimit) return null;
                      const dim = focusKey != null && focusKey !== s.key ? 0.28 : 1;
                      return /* @__PURE__ */ jsx("circle", { cx: xPx(xs[i]), cy: yScale(v), r: 4, fill: colorOf(s, defs.indexOf(s)), stroke: "var(--chart-surface)", strokeWidth: 2, opacity: dim }, s.key);
                    }
                  }
                  return null;
                })
              ] }) }),
              hx != null && /* @__PURE__ */ jsxs("g", { pointerEvents: "none", "data-crosshair": true, children: [
                /* @__PURE__ */ jsx("line", { x1: hx, x2: hx, y1: 0, y2: plotH, stroke: "var(--chart-ink)", strokeOpacity: 0.45, strokeWidth: 1, shapeRendering: "crispEdges" }),
                shown.map((s) => {
                  const v = cols.sm[s.key][hoverIdx];
                  if (!isNum(v) || useLog && v <= 0) return null;
                  const dim = focusKey != null && focusKey !== s.key ? 0.4 : 1;
                  return /* @__PURE__ */ jsx("circle", { cx: hx, cy: yScale(v), r: 4, fill: colorOf(s, defs.indexOf(s)), stroke: "var(--chart-surface)", strokeWidth: 2, opacity: dim }, s.key);
                })
              ] }),
              drag && /* @__PURE__ */ jsx(
                "rect",
                {
                  x: Math.min(xPx(drag.a), xPx(drag.b)) - slideNow.current,
                  width: Math.abs(xPx(drag.b) - xPx(drag.a)),
                  y: 0,
                  height: plotH,
                  fill: "var(--chart-ink)",
                  opacity: 0.1,
                  pointerEvents: "none",
                  "data-zoom-selection": true
                }
              ),
              /* @__PURE__ */ jsx(
                "rect",
                {
                  x: 0,
                  y: 0,
                  width: plotW,
                  height: plotH,
                  fill: "transparent",
                  style: { cursor: "crosshair" },
                  onPointerMove: onMove,
                  onPointerDown: onDown,
                  onPointerUp: onUp,
                  onPointerLeave: leave,
                  onPointerCancel: () => {
                    dragRef.current = null;
                    setDrag(null);
                    leave();
                  },
                  onDoubleClick: () => zoomed && setZoom(null),
                  "data-testid": "metric-overlay"
                }
              )
            ] })
          ] }),
          empty && /* @__PURE__ */ jsx("div", { className: "yunui-metric-empty", style: { left: M2.left, right: M2.right, top: M2.top, height: plotH }, children: /* @__PURE__ */ jsx("span", { children: labels.empty }) }),
          !empty && collecting && /* @__PURE__ */ jsx("div", { className: "yunui-metric-empty", style: { left: M2.left, right: M2.right, top: M2.top, height: plotH }, children: /* @__PURE__ */ jsx("span", { children: labels.collecting(pts.filter((p) => shown.some((s) => isNum(p.values[s.key]))).length, minSamples) }) }),
          hx != null && /* @__PURE__ */ jsxs("div", { className: "yunui-metric-tip", role: "presentation", style: { top: M2.top + 4, [flip ? "right" : "left"]: flip ? width - (M2.left + hx) + 12 : M2.left + hx + 12 }, "data-yunui": "metric-tooltip", children: [
            /* @__PURE__ */ jsx("div", { className: "yunui-metric-tip-head", children: fmtFull(xs[hoverIdx]) }),
            rows.map((r) => /* @__PURE__ */ jsxs("div", { className: "yunui-metric-tip-row", "data-focus": focusKey === r.key || void 0, children: [
              /* @__PURE__ */ jsx("span", { className: "yunui-metric-key", style: keyStyle(r.color, r.dashed, r.muted), "aria-hidden": true }),
              /* @__PURE__ */ jsx("span", { className: "yunui-metric-tip-value", children: r.value == null ? labels.missing : formatY(r.value) }),
              /* @__PURE__ */ jsx("span", { className: "yunui-metric-tip-label", children: r.label }),
              smoothW > 0 && r.raw != null && r.value != null && Math.abs(r.raw - r.value) > 1e-9 && /* @__PURE__ */ jsxs("span", { className: "yunui-metric-tip-raw", children: [
                labels.raw,
                " ",
                formatY(r.raw)
              ] })
            ] }, r.key)),
            nearestMarker && /* @__PURE__ */ jsx("div", { className: "yunui-metric-tip-marker", children: nearestMarker.label })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsxs("p", { id: `${uid}-hint`, className: "yunui-metric-sr", children: [
      labels.keyboardHint,
      " ",
      labels.zoomHint
    ] }),
    /* @__PURE__ */ jsx("p", { className: "yunui-metric-sr", "aria-live": "polite", children: hoverLabel }),
    zoomed && !expandedView && /* @__PURE__ */ jsx("span", { className: "yunui-metric-sr", children: labels.zoomed })
  ] });
}
var M = { top: 14, right: 6, bottom: 22 };
function ColumnChart({ data, ariaLabel, height = 150, formatValue = (v) => compact(v), unit, color = "var(--chart-1)", markers, className }) {
  const ref = useRef(null);
  const [width, setWidth] = useState(480);
  const [active, setActive] = useState(null);
  const uid = useId().replace(/:/g, "");
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = Math.floor(el.getBoundingClientRect().width);
      if (w > 0) setWidth((c) => c === w ? c : w);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const max = useMemo(() => data.reduce((m, d2) => Math.max(m, d2.value), 0), [data]);
  const top = niceMax(max * 1.04 || 1);
  const ticks = linearTicks(0, top, Math.max(2, Math.min(4, Math.floor((height - 36) / 34))));
  const labels = ticks.map((t) => compact(t));
  const left = Math.max(26, Math.ceil(Math.max(...labels.map((l) => l.length)) * 6.4) + 12);
  const plotW = Math.max(40, width - left - M.right);
  const plotH = Math.max(40, height - M.top - M.bottom);
  const n = Math.max(1, data.length);
  const band = plotW / n;
  const bw = Math.max(2, Math.min(24, band - 3));
  const y = (v) => plotH - v / top * plotH;
  const maxLabel = Math.max(1, ...data.map((d2) => d2.label.length));
  const k = Math.max(1, Math.ceil((maxLabel * 6.4 + 10) / band));
  const maxIdx = max > 0 ? data.findIndex((d2) => d2.value === max) : -1;
  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = Math.min(n - 1, Math.max(0, Math.floor((e.clientX - rect.left) / rect.width * n)));
    setActive(data.length ? i : null);
  };
  const onKey = (e) => {
    if (!data.length) return;
    const cur = active ?? -1;
    if (e.key === "ArrowRight") setActive(Math.min(data.length - 1, cur + 1));
    else if (e.key === "ArrowLeft") setActive(Math.max(0, cur < 0 ? data.length - 1 : cur - 1));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(data.length - 1);
    else if (e.key === "Escape") setActive(null);
    else return;
    e.preventDefault();
  };
  const d = active != null ? data[active] : void 0;
  const cx = (i) => left + band * i + band / 2;
  const flip = active != null && cx(active) > width * 0.6;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref,
      className: cn("yunui-metric", className),
      "data-yunui": "column-chart",
      role: "group",
      "aria-label": ariaLabel,
      tabIndex: 0,
      onKeyDown: onKey,
      onBlur: () => setActive(null),
      style: { height, position: "relative", outline: "none" },
      children: [
        /* @__PURE__ */ jsx("svg", { width, height, role: "img", "aria-label": ariaLabel, style: { display: "block", overflow: "visible" }, children: /* @__PURE__ */ jsxs("g", { transform: `translate(${left},${M.top})`, children: [
          ticks.map((t, i) => /* @__PURE__ */ jsxs("g", { children: [
            /* @__PURE__ */ jsx("line", { x1: 0, x2: plotW, y1: y(t), y2: y(t), stroke: i === 0 ? "var(--chart-axis)" : "var(--chart-grid)", shapeRendering: "crispEdges" }),
            /* @__PURE__ */ jsx("text", { x: -8, y: y(t), textAnchor: "end", dominantBaseline: "middle", fontSize: 11, fill: "var(--chart-ink)", style: { fontVariantNumeric: "tabular-nums" }, children: labels[i] })
          ] }, t)),
          data.map((p, i) => {
            const h = Math.max(p.value > 0 ? 1 : 0, p.value / top * plotH);
            const x = band * i + (band - bw) / 2;
            const r = Math.min(4, bw / 2, h);
            const path = h > 0 ? `M${x},${plotH} V${plotH - h + r} Q${x},${plotH - h} ${x + r},${plotH - h} H${x + bw - r} Q${x + bw},${plotH - h} ${x + bw},${plotH - h + r} V${plotH} Z` : "";
            return /* @__PURE__ */ jsxs("g", { className: "yunui-column-bar", opacity: active == null || active === i ? 1 : 0.55, children: [
              path && /* @__PURE__ */ jsx("path", { d: path, fill: color }),
              i % k === 0 && /* @__PURE__ */ jsx("text", { x: band * i + band / 2, y: plotH + 15, textAnchor: "middle", fontSize: 11, fill: "var(--chart-ink)", style: { fontVariantNumeric: "tabular-nums" }, children: p.label })
            ] }, p.id);
          }),
          maxIdx >= 0 && max > 0 && !markers?.some((m) => m.id === data[maxIdx].id) && /* @__PURE__ */ jsx("text", { x: band * maxIdx + band / 2, y: y(max) - 5, textAnchor: "middle", fontSize: 11, fontWeight: 600, fill: "var(--text-primary, currentColor)", children: formatValue(max) }),
          markers?.map((m) => {
            const i = data.findIndex((p) => p.id === m.id);
            if (i < 0) return null;
            return /* @__PURE__ */ jsxs("g", { "data-marker": m.id, children: [
              /* @__PURE__ */ jsx("line", { x1: band * i + band / 2, x2: band * i + band / 2, y1: -4, y2: plotH, stroke: "var(--chart-marker)", shapeRendering: "crispEdges" }),
              /* @__PURE__ */ jsx("text", { x: band * i + band / 2 + 4, y: -3, fontSize: 10, fill: "var(--chart-ink)", children: m.label })
            ] }, m.id);
          }),
          /* @__PURE__ */ jsx("rect", { x: 0, y: 0, width: plotW, height: plotH, fill: "transparent", onPointerMove: onMove, onPointerLeave: () => setActive(null), "data-testid": "column-overlay" })
        ] }) }),
        d && active != null && /* @__PURE__ */ jsxs("div", { className: "yunui-metric-tip", role: "presentation", style: { top: 0, [flip ? "right" : "left"]: flip ? width - cx(active) + 10 : cx(active) + 10 }, "data-yunui": "column-tooltip", children: [
          /* @__PURE__ */ jsx("div", { className: "yunui-metric-tip-head", children: d.title ?? d.label }),
          /* @__PURE__ */ jsxs("div", { className: "yunui-metric-tip-row", children: [
            /* @__PURE__ */ jsx("span", { className: "yunui-metric-key", style: { background: color, width: 8, height: 8, borderRadius: 2 }, "aria-hidden": true }),
            /* @__PURE__ */ jsx("span", { className: "yunui-metric-tip-value", children: formatValue(d.value) }),
            unit && /* @__PURE__ */ jsx("span", { className: "yunui-metric-tip-label", children: unit })
          ] })
        ] }),
        /* @__PURE__ */ jsx("p", { id: `${uid}-d`, className: "yunui-metric-sr", "aria-live": "polite", children: d ? `${d.title ?? d.label}: ${formatValue(d.value)}${unit ? ` ${unit}` : ""}` : "" })
      ]
    }
  );
}

export { ColumnChart, MetricChart, compact as compactNumber, ema, linearTicks, logTicks, niceMax, timeTicks };
//# sourceMappingURL=charts.js.map
//# sourceMappingURL=charts.js.map