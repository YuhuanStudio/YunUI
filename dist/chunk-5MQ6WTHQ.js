"use client";
// src/lib/monotone-path.ts
function monotonePath(points) {
  const n = points.length;
  if (n === 0) return "";
  const f = (v) => v.toFixed(2);
  if (n === 1) return `M${f(points[0].x)},${f(points[0].y)}`;
  if (n === 2) return `M${f(points[0].x)},${f(points[0].y)} L${f(points[1].x)},${f(points[1].y)}`;
  const dx = [];
  const slope = [];
  for (let i = 0; i < n - 1; i++) {
    const w = points[i + 1].x - points[i].x;
    dx.push(w);
    slope.push(w === 0 ? 0 : (points[i + 1].y - points[i].y) / w);
  }
  const tangent = new Array(n).fill(0);
  tangent[0] = slope[0];
  tangent[n - 1] = slope[n - 2];
  for (let i = 1; i < n - 1; i++) {
    const a = slope[i - 1];
    const b = slope[i];
    tangent[i] = a * b <= 0 ? 0 : 2 * a * b / (a + b);
  }
  for (let i = 0; i < n - 1; i++) {
    const s = slope[i];
    if (s === 0) {
      tangent[i] = 0;
      tangent[i + 1] = 0;
      continue;
    }
    const a = tangent[i] / s;
    const b = tangent[i + 1] / s;
    const h = Math.hypot(a, b);
    if (h > 3) {
      tangent[i] = 3 * a * s / h;
      tangent[i + 1] = 3 * b * s / h;
    }
  }
  let d = `M${f(points[0].x)},${f(points[0].y)}`;
  for (let i = 0; i < n - 1; i++) {
    const p = points[i];
    const q = points[i + 1];
    const w = dx[i] / 3;
    d += ` C${f(p.x + w)},${f(p.y + tangent[i] * w)} ${f(q.x - w)},${f(q.y - tangent[i + 1] * w)} ${f(q.x)},${f(q.y)}`;
  }
  return d;
}

export { monotonePath };
//# sourceMappingURL=chunk-5MQ6WTHQ.js.map
//# sourceMappingURL=chunk-5MQ6WTHQ.js.map