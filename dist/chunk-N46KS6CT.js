"use client";
// src/live/spark-core.ts
function sparkGeometry(points, windowMs, width, height, max) {
  if (points.length < 2) return null;
  const newest = points[points.length - 1].t;
  const kept = points.filter((p) => p.t >= newest - windowMs);
  if (kept.length < 2) return null;
  const top = max ?? Math.max(1, ...kept.map((p) => p.v));
  const pxPerMs = width / windowMs;
  const pad = 1;
  const y = (v) => pad + (height - 2 * pad) * (1 - Math.min(1, Math.max(0, v / top)));
  const x = (t) => (t - newest) * pxPerMs;
  const fmt = (n) => Math.round(n * 100) / 100;
  const pts = kept.map((p) => `${fmt(x(p.t))},${fmt(y(p.v))}`);
  const full = "M" + pts.join("L");
  const line = "M" + pts.slice(0, -1).join("L");
  const first = x(kept[0].t);
  const area = `${full}L0,${height}L${fmt(first)},${height}Z`;
  const prev = kept[kept.length - 2];
  const last = kept[kept.length - 1];
  const tail = `M${fmt(x(prev.t))},${fmt(y(prev.v))}L0,${fmt(y(last.v))}`;
  return { line, area, tail, pxPerMs, max: top };
}
var slide = (ageMs, pxPerMs) => -Math.max(0, ageMs) * pxPerMs;

export { slide, sparkGeometry };
//# sourceMappingURL=chunk-N46KS6CT.js.map
//# sourceMappingURL=chunk-N46KS6CT.js.map