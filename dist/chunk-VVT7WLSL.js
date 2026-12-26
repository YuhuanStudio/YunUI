"use client";
import { useMetricGroup } from './chunk-OH63BE6B.js';
import { monotonePath } from './chunk-5MQ6WTHQ.js';
import { isNum, ema, lowerBound, niceMax, logTicks, linearTicks, makeYScale, lineRuns, thinRun, timeTicks, nearestIndex, compact } from './chunk-47BHZ46V.js';
import { Modal } from './chunk-6BBZBRHH.js';
import { useWidth, ChartLegend, Swatch, axisText, GridLine, ChartEmpty, ChartTooltip, tooltipSide, consumeKey } from './chunk-I62ARVDM.js';
import { useSteady } from './chunk-SPWF3RB2.js';
import { onScreen } from './chunk-3HENBNGS.js';
import { TextAction, IconAction } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import { prefersReducedMotion } from './chunk-DTKNU54Y.js';
import { useMemo, useState, useId, useRef, useEffect, useLayoutEffect, useCallback, createElement } from 'react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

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
var defaultFormat = (v) => compact(v);
function useFrozen(value, frozen) {
  const held = useRef(value);
  if (!frozen) held.current = value;
  return held.current;
}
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
  const width = useWidth(boxRef, 640);
  const [seen, setSeen] = useState(true);
  useEffect(() => boxRef.current ? onScreen(boxRef.current, setSeen) : void 0, []);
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
  const steadySeries = useSteady(series);
  const defs = useMemo(() => {
    const seen2 = /* @__PURE__ */ new Set();
    return steadySeries.filter((s) => s.key && !seen2.has(s.key) && (seen2.add(s.key), true));
  }, [steadySeries]);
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
  const M = { top: 8, right: 10, bottom: 22, left };
  const plotW = Math.max(40, width - M.left - M.right);
  const plotH = Math.max(40, height - M.top - M.bottom);
  const xPx = (x) => (x - x0) / span * plotW;
  const yScale = makeYScale(useLog ? "log" : "linear", yMin, yTop, 0, plotH);
  const slideNow = useRef(0);
  useLayoutEffect(() => {
    const root = boxRef.current;
    if (!root) return;
    const moving = root.querySelectorAll("[data-live-layer], [data-live-axis]");
    const apply = (px) => {
      slideNow.current = px;
      for (const element of moving) element.style.setProperty("--live-shift", px.toFixed(2));
    };
    if (!sliding || frozen || !seen || prefersReducedMotion() || !newestAt) {
      if (!frozen && slideNow.current) apply(0);
      return;
    }
    let id = 0;
    let wait;
    let drawn = -1;
    const step = 0.25 * span / plotW;
    const frame = () => {
      const px = Math.min(plotW, Math.max(0, (Date.now() - newestAt) / span * plotW));
      if (Math.abs(px - drawn) >= 0.25 || px === plotW) apply(drawn = px);
      if (px === plotW) return;
      if (step > 32) wait = setTimeout(() => {
        id = requestAnimationFrame(frame);
      }, step - 16);
      else id = requestAnimationFrame(frame);
    };
    frame();
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(wait);
    };
  }, [sliding, frozen, seen, newestAt, span, plotW]);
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
          const d = `${monotonePath(thinRun(r, plotW))} L${r[r.length - 1].x.toFixed(2)},${plotH} L${r[0].x.toFixed(2)},${plotH} Z`;
          out.push(/* @__PURE__ */ jsx("path", { d, fill: `url(#${uid}-a-${idx})`, stroke: "none", opacity: dim }, `${s.key}-area-${k}`));
        });
      }
      rawRuns?.forEach((r, k) => {
        if (r.length < 2) return;
        out.push(/* @__PURE__ */ jsx("path", { d: monotonePath(thinRun(r, plotW)), fill: "none", stroke: color, strokeWidth: 1, opacity: 0.22 * dim, strokeLinejoin: "round", strokeLinecap: "round" }, `${s.key}-raw-${k}`));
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
              d: monotonePath(thinRun(r, plotW)),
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
  }, [shown, defs, cols, xs, pts, gapLimit, toXY, smoothW, focusKey, useLog, wantArea, plotW, plotH, uid, collecting]);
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
  const reach = Math.max(maxGap ?? 0, median * 3, span / 40);
  const hoverValid = hoverIdx >= 0 && Math.abs(xs[hoverIdx] - (hoverX ?? 0)) <= reach && xs[hoverIdx] >= x0 && xs[hoverIdx] <= x1;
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
    const px = clientX - rect.left - M.left + slideNow.current;
    return x0 + Math.min(plotW, Math.max(0, px)) / plotW * span;
  };
  const onMove = (e) => {
    if (dragRef.current) {
      setDrag({ a: dragRef.current.a, b: timeAt(e.clientX) });
      return;
    }
    const t = timeAt(e.clientX);
    const at = nearestIndex(xs, t);
    setHoverX(at >= 0 && Math.abs(xs[at] - t) <= reach ? xs[at] : t);
    const rect = svgRef.current?.getBoundingClientRect();
    if (rect && shown.length > 1) {
      const i = nearestIndex(xs, t);
      const py = e.clientY - rect.top - M.top;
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
    else if (e.key === "Escape" && hoverX != null) {
      consumeKey(e);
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
  const hoverLabel = hoverValid ? `${fmtFull(xs[hoverIdx])}: ${rows.map((r) => `${r.label} ${r.value == null ? labels.missing : formatY(r.value)}`).join(", ")}` : "";
  return /* @__PURE__ */ jsxs("div", { className: cn("yunui-metric", className), "data-yunui": "metric-chart", "data-live": sliding || void 0, ref: boxRef, children: [
    (hasLegend || hasTools) && /* @__PURE__ */ jsxs("div", { className: "mb-1.5 flex min-h-6 items-center justify-between gap-2", children: [
      hasLegend ? /* @__PURE__ */ jsx(
        ChartLegend,
        {
          label: labels.legend,
          hint: labels.isolateHint,
          onToggle: toggleLegend,
          onPoint: setLegendHover,
          items: defs.map((s, i) => ({
            key: s.key,
            label: s.label,
            mark: /* @__PURE__ */ jsx(Swatch, { color: colorOf(s, i), dashed: s.dashed, muted: s.muted }),
            off: isolated ? isolated !== s.key : hidden.has(s.key)
          }))
        }
      ) : /* @__PURE__ */ jsx("span", {}),
      hasTools && /* @__PURE__ */ jsxs("div", { className: "ml-auto flex shrink-0 items-center gap-0.5", role: "toolbar", "aria-label": ariaLabel, children: [
        zoomed && /* @__PURE__ */ jsx(TextAction, { onClick: () => setZoom(null), children: labels.reset }),
        tools?.smooth && /* @__PURE__ */ jsx(IconAction, { label: labels.smooth, "aria-pressed": smoothOn, className: "aria-pressed:bg-selected aria-pressed:text-foreground", onClick: () => setSmoothOn((v) => !v), children: /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", "aria-hidden": true, children: [
          /* @__PURE__ */ jsx("path", { d: "M1.5 9c1.2-3 2.3 1 3.5-2s2.3 1 3.5-2 2.3 1 3.5-1 1.5 0 2.5-1", opacity: ".4" }),
          /* @__PURE__ */ jsx("path", { d: "M1.5 11c3-4 5.5 0 7-3s4 1 6-3" })
        ] }) }),
        tools?.log && /* @__PURE__ */ jsx(
          TextAction,
          {
            "aria-pressed": scaleKind === "log",
            "aria-label": scaleKind === "log" ? labels.linearScale : labels.logScale,
            title: scaleKind === "log" ? labels.linearScale : labels.logScale,
            className: "aria-pressed:bg-selected aria-pressed:text-foreground",
            onClick: () => {
              const next = scaleKind === "log" ? "linear" : "log";
              onScaleChange ? onScaleChange(next) : setOwnScale(next);
            },
            children: "log"
          }
        ),
        onExpand && /* @__PURE__ */ jsx(IconAction, { label: labels.expand, onClick: onExpand, children: /* @__PURE__ */ jsx("svg", { viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, children: /* @__PURE__ */ jsx("path", { d: "M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5l-4.5 4.5M2.5 13.5 7 9" }) }) })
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
              /* @__PURE__ */ jsx("clipPath", { id: `${uid}-c`, children: /* @__PURE__ */ jsx("rect", { x: -6, y: -6, width: plotW + 12, height: plotH + 12 }) }),
              /* @__PURE__ */ jsx("clipPath", { id: `${uid}-cx`, children: /* @__PURE__ */ jsx("rect", { x: 0, y: plotH, width: plotW, height: M.bottom }) }),
              defs.map((s, i) => /* @__PURE__ */ jsxs("linearGradient", { id: `${uid}-a-${i}`, x1: "0", y1: "0", x2: "0", y2: "1", children: [
                /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: colorOf(s, i), stopOpacity: "0.16" }),
                /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: colorOf(s, i), stopOpacity: "0.02" })
              ] }, s.key))
            ] }),
            /* @__PURE__ */ jsxs("g", { transform: `translate(${M.left},${M.top})`, children: [
              bands?.map((b, i) => {
                const ya = Math.max(0, Math.min(plotH, yScale(Math.max(b.from, b.to))));
                const yb = Math.max(0, Math.min(plotH, yScale(Math.min(b.from, b.to))));
                if (yb - ya < 0.5) return null;
                return /* @__PURE__ */ jsxs("g", { "data-band": b.tone, children: [
                  /* @__PURE__ */ jsx("rect", { x: 0, y: ya, width: plotW, height: yb - ya, fill: BAND_COLOR[b.tone], opacity: 0.09 }),
                  b.label && yb - ya > 12 && /* @__PURE__ */ jsx("text", { ...axisText, x: plotW - 4, y: ya + 11, textAnchor: "end", children: b.label })
                ] }, i);
              }),
              yTicks.map((t, i) => /* @__PURE__ */ jsxs("g", { children: [
                /* @__PURE__ */ jsx(GridLine, { x2: plotW, y: yScale(t), base: i === 0 }),
                /* @__PURE__ */ jsx("text", { ...axisText, x: -8, y: yScale(t), textAnchor: "end", dominantBaseline: "middle", "data-axis": "y", children: yLabels[i] })
              ] }, t)),
              /* @__PURE__ */ jsx("g", { clipPath: `url(#${uid}-cx)`, children: /* @__PURE__ */ jsx("g", { "data-live-axis": true, children: ticks.map((t) => /* @__PURE__ */ createElement("text", { ...axisText, key: t, x: xPx(t), y: plotH + 15, textAnchor: "middle", "data-axis": "x" }, formatX(t))) }) }),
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
          (empty || collecting) && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute", style: { left: M.left, right: M.right, top: M.top, height: plotH }, children: /* @__PURE__ */ jsx(ChartEmpty, { children: empty ? labels.empty : labels.collecting(pts.filter((p) => shown.some((s) => isNum(p.values[s.key]))).length, minSamples) }) }),
          hx != null && /* @__PURE__ */ jsx(
            ChartTooltip,
            {
              "data-yunui": "metric-tooltip",
              style: { top: M.top + 4, ...tooltipSide(M.left + hx, width) },
              head: fmtFull(xs[hoverIdx]),
              rows: rows.map((r) => ({
                key: r.key,
                mark: /* @__PURE__ */ jsx(Swatch, { color: r.color, dashed: r.dashed, muted: r.muted }),
                label: r.label,
                value: r.value == null ? labels.missing : formatY(r.value),
                note: smoothW > 0 && r.raw != null && r.value != null && Math.abs(r.raw - r.value) > 1e-9 ? `${labels.raw} ${formatY(r.raw)}` : void 0,
                focus: focusKey === r.key
              })),
              foot: nearestMarker?.label
            }
          )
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

export { MetricChart };
//# sourceMappingURL=chunk-VVT7WLSL.js.map
//# sourceMappingURL=chunk-VVT7WLSL.js.map