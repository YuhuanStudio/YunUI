// SVG shapes → the lines of a SwiftUI Path.
const n = (x) => String(+x.toFixed(3));
const at = (x, y) => `.init(x: ${n(x)}, y: ${n(y)})`;

/** An elliptical arc as cubic curves (SVG 1.1, F.6). */
function arc(x1, y1, rx, ry, turn, large, sweep, x2, y2) {
    const f = (turn * Math.PI) / 180, c = Math.cos(f), s = Math.sin(f), dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, x = c * dx + s * dy, y = -s * dx + c * dy;
    const grow = Math.sqrt(Math.max(1, (x / rx) ** 2 + (y / ry) ** 2)); rx *= grow; ry *= grow;
    const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (rx * ry) ** 2 - (rx * y) ** 2 - (ry * x) ** 2) / ((rx * y) ** 2 + (ry * x) ** 2)), cx = (k * rx * y) / ry, cy = (-k * ry * x) / rx;
    const from = Math.atan2((y - cy) / ry, (x - cx) / rx); let by = Math.atan2((-y - cy) / ry, (-x - cx) / rx) - from;
    if (sweep && by < 0) by += 2 * Math.PI; if (!sweep && by > 0) by -= 2 * Math.PI;
    const parts = Math.ceil(Math.abs(by) / (Math.PI / 2) - 1e-6), step = by / parts, t = (4 / 3) * Math.tan(step / 4), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const put = (u, v) => [c * (rx * u + cx) - s * (ry * v + cy) + mx, s * (rx * u + cx) + c * (ry * v + cy) + my];
    return Array.from({ length: parts }, (_, i) => { const a = from + i * step, b = a + step; return [put(Math.cos(a) - t * Math.sin(a), Math.sin(a) + t * Math.cos(a)), put(Math.cos(b) + t * Math.sin(b), Math.sin(b) - t * Math.cos(b)), put(Math.cos(b), Math.sin(b))]; });
}

function path(d) {
    const out = []; let x = 0, y = 0, sx = 0, sy = 0, last = null;
    const count = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
    for (const [, letter, rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
        const up = letter.toUpperCase(), rel = letter !== up; if (!(up in count)) throw new Error(`path ${letter}`);
        // the two flags of an arc may be written without a space
        const nums = up === "A" ? [...rest.matchAll(/(-?[\d.]+)[\s,]*(-?[\d.]+)[\s,]*(-?[\d.]+)[\s,]*([01])[\s,]*([01])[\s,]*(-?\d*\.?\d+)[\s,]*(-?\d*\.?\d+)/g)].flatMap((m) => m.slice(1).map(Number)) : (rest.match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? []).map(Number);
        for (let i = 0; i === 0 || i < nums.length; i += count[up] || 1) {
            const a = nums.slice(i, i + count[up]), ox = rel ? x : 0, oy = rel ? y : 0;
            if (up === "Z") { out.push("p.closeSubpath()"); [x, y] = [sx, sy]; }
            else if (up === "M" && i === 0) { [x, y] = [a[0] + ox, a[1] + oy]; [sx, sy] = [x, y]; out.push(`p.move(to: ${at(x, y)})`); }
            else if ("MLHV".includes(up)) { [x, y] = up === "H" ? [a[0] + ox, y] : up === "V" ? [x, a[0] + oy] : [a[0] + ox, a[1] + oy]; out.push(`p.addLine(to: ${at(x, y)})`); }
            else if (up === "A") { const [ex, ey] = [a[5] + ox, a[6] + oy]; for (const [p, q, e] of arc(x, y, a[0], a[1], a[2], a[3], a[4], ex, ey)) out.push(`p.addCurve(to: ${at(...e)}, control1: ${at(...p)}, control2: ${at(...q)})`); [x, y] = [ex, ey]; }
            else if (up === "Q") { out.push(`p.addQuadCurve(to: ${at(a[2] + ox, a[3] + oy)}, control: ${at(a[0] + ox, a[1] + oy)})`); [x, y] = [a[2] + ox, a[3] + oy]; }
            else { const p = up === "S" ? [last ? 2 * x - last[0] : x, last ? 2 * y - last[1] : y, ...a.map((v, j) => v + (j % 2 ? oy : ox))] : a.map((v, j) => v + (j % 2 ? oy : ox)); out.push(`p.addCurve(to: ${at(p[4], p[5])}, control1: ${at(p[0], p[1])}, control2: ${at(p[2], p[3])})`); last = [p[2], p[3]]; [x, y] = [p[4], p[5]]; continue; }
            last = null;
        }
    }
    return out;
}

export function glyph(shapes) {
    return shapes.flatMap((s) => {
        const v = (k) => +(s[k] ?? 0);
        switch (s.tag) {
            case "path": return path(s.d);
            case "line": return [`p.move(to: ${at(v("x1"), v("y1"))})`, `p.addLine(to: ${at(v("x2"), v("y2"))})`];
            case "circle": return [`p.addEllipse(in: .init(x: ${n(v("cx") - v("r"))}, y: ${n(v("cy") - v("r"))}, width: ${n(2 * v("r"))}, height: ${n(2 * v("r"))}))`];
            case "rect": return [`p.addRoundedRect(in: .init(x: ${n(v("x"))}, y: ${n(v("y"))}, width: ${n(v("width"))}, height: ${n(v("height"))}), cornerSize: .init(width: ${n(v("rx"))}, height: ${n(v("rx"))}))`];
            case "polyline": case "polygon": { const p = s.points.trim().split(/[\s,]+/).map(Number); return [...Array(p.length / 2).keys()].map((i) => `p.${i ? "addLine" : "move"}(to: ${at(p[2 * i], p[2 * i + 1])})`).concat(s.tag === "polygon" ? "p.closeSubpath()" : []); }
            default: throw new Error(`a glyph with <${s.tag}>`);
        }
    });
}
