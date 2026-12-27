"use client";
// src/lib/ansi.ts
var INK = [
  "text-muted-foreground",
  "text-error",
  "text-success",
  "text-warning",
  "text-info",
  "text-[color-mix(in_oklab,var(--error),var(--info))]",
  "text-[color-mix(in_oklab,var(--success),var(--info))]",
  "text-foreground"
];
var GROUND = [
  "bg-selected",
  "bg-error-soft",
  "bg-success-soft",
  "bg-warning-soft",
  "bg-info-soft",
  "bg-[color-mix(in_oklab,color-mix(in_oklab,var(--error),var(--info))_12%,transparent)]",
  "bg-[color-mix(in_oklab,color-mix(in_oklab,var(--success),var(--info))_12%,transparent)]",
  "bg-selected"
];
function classes(s) {
  const out = [];
  if (s.inverse) out.push("bg-foreground text-background");
  else {
    if (s.ink !== void 0) out.push(INK[s.ink]);
    else if (s.dim) out.push("text-muted-foreground");
    else if (s.bold) out.push("text-foreground");
    if (s.ground !== void 0) out.push(GROUND[s.ground]);
  }
  if (s.bold) out.push("font-semibold");
  if (s.italic) out.push("italic");
  if (s.underline) out.push("underline");
  return out.join(" ");
}
function nearest(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max - min < 48) return void 0;
  const half = (max + min) / 2;
  return (r > half ? 1 : 0) | (g > half ? 2 : 0) | (b > half ? 4 : 0);
}
function indexed(n) {
  if (n < 16) return n % 8;
  if (n > 231) return void 0;
  const at = n - 16;
  return nearest(Math.floor(at / 36) * 51, Math.floor(at / 6) % 6 * 51, at % 6 * 51);
}
function sgr(style, codes) {
  let s = { ...style };
  for (let i = 0; i < codes.length; i++) {
    const c = codes[i];
    if (c === 0) s = {};
    else if (c === 1) s.bold = true;
    else if (c === 2) s.dim = true;
    else if (c === 3) s.italic = true;
    else if (c === 4) s.underline = true;
    else if (c === 7) s.inverse = true;
    else if (c === 22) s.bold = s.dim = false;
    else if (c === 23) s.italic = false;
    else if (c === 24) s.underline = false;
    else if (c === 27) s.inverse = false;
    else if (c >= 30 && c <= 37 || c >= 90 && c <= 97) s.ink = c % 10;
    else if (c >= 40 && c <= 47 || c >= 100 && c <= 107) s.ground = c % 10;
    else if (c === 39) delete s.ink;
    else if (c === 49) delete s.ground;
    else if (c === 38 || c === 48) {
      const key = c === 38 ? "ink" : "ground";
      const hue = codes[i + 1] === 5 ? indexed(codes[i + 2] ?? 0) : nearest(codes[i + 2] ?? 0, codes[i + 3] ?? 0, codes[i + 4] ?? 0);
      i += codes[i + 1] === 5 ? 2 : 4;
      if (hue === void 0) delete s[key];
      else s[key] = hue;
    }
  }
  return s;
}
var TOKEN = /\x1b\[([0-?]*)[ -/]*([@-~])|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b[^\[\]]|\r\n|[\r\n\b]/g;
var UNFINISHED = /\x1b(?:\[[0-?]*[ -/]*|\][^\x07\x1b]*\x1b?)?$|\r$/;
var ansiStart = () => ({ source: "", lines: [], open: [], style: {}, rest: "", returned: false });
function ansiLines(state, output) {
  if (!output.startsWith(state.source)) Object.assign(state, ansiStart());
  const added = output.slice(state.source.length);
  if (added) {
    state.source = output;
    let text = state.rest + added;
    const cut = UNFINISHED.exec(text);
    state.rest = cut ? cut[0] : "";
    if (cut) text = text.slice(0, cut.index);
    let cls = classes(state.style);
    const write = (part) => {
      if (!part) return;
      if (state.returned) {
        state.open = [];
        state.returned = false;
      }
      const last = state.open[state.open.length - 1];
      if (last && last.cls === cls) state.open[state.open.length - 1] = { text: last.text + part, cls };
      else state.open.push({ text: part, cls });
    };
    let from = 0;
    TOKEN.lastIndex = 0;
    for (let match = TOKEN.exec(text); match; match = TOKEN.exec(text)) {
      write(text.slice(from, match.index));
      from = TOKEN.lastIndex;
      const token = match[0];
      if (token === "\n" || token === "\r\n") {
        state.lines.push({ runs: state.open });
        state.open = [];
        state.returned = false;
      } else if (token === "\r") state.returned = true;
      else if (token === "\b") {
        const last = state.open[state.open.length - 1];
        if (last) state.open[state.open.length - 1] = { text: last.text.slice(0, -1), cls: last.cls };
      } else if (match[2] === "m") {
        state.style = sgr(state.style, (match[1] || "0").split(";").map(Number));
        cls = classes(state.style);
      } else if (match[2] === "K" && match[1] === "2") state.open = [];
    }
    write(text.slice(from));
  }
  return state.open.length ? [...state.lines, { runs: state.open.slice() }] : state.lines.slice();
}
var ansiText = (lines) => lines.map((line) => line.runs.map((run) => run.text).join("")).join("\n");

export { ansiLines, ansiStart, ansiText };
//# sourceMappingURL=chunk-W47XJBTI.js.map
//# sourceMappingURL=chunk-W47XJBTI.js.map