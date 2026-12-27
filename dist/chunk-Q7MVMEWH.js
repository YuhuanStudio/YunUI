"use client";
// src/content/warm-grammar.ts
var SLICE_MS = 8;
var SAMPLE = 'export const a = fn(1, "b") // c';
function grammarPatterns(registration) {
  const found = /* @__PURE__ */ new Set();
  const walk = (node) => {
    if (!node || typeof node !== "object") return;
    for (const [key, value] of Object.entries(node)) {
      if (typeof value !== "string") walk(value);
      else if (key === "match" || key === "begin" || key === "end" || key === "while") found.add(value);
    }
  };
  walk(registration);
  return [...found];
}
var pause = () => new Promise((done) => {
  const scheduler = globalThis.scheduler;
  if (scheduler?.yield) return void scheduler.yield().then(done);
  if (typeof MessageChannel === "undefined") return void setTimeout(done, 0);
  const { port1, port2 } = new MessageChannel();
  port1.onmessage = () => {
    port1.close();
    done();
  };
  port2.postMessage(null);
});
async function warmPatterns(patterns, cache, construct) {
  let since = performance.now();
  for (const pattern of patterns) {
    if (cache.has(pattern)) continue;
    try {
      const regex = construct(pattern);
      regex.lastIndex = 0;
      regex.exec(SAMPLE);
      cache.set(pattern, regex);
    } catch {
    }
    if (performance.now() - since < SLICE_MS) continue;
    await pause();
    since = performance.now();
  }
}

export { grammarPatterns, warmPatterns };
//# sourceMappingURL=chunk-Q7MVMEWH.js.map
//# sourceMappingURL=chunk-Q7MVMEWH.js.map