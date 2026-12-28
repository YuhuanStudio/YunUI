"use client";
// src/content/warm-grammar.ts
var SLICE_MS = 8;
var SAMPLE = 'export const a = fn(1, "b") // c';
var Uncompiled = class extends Error {
  constructor(patterns) {
    super("rules to compile first");
    this.patterns = patterns;
  }
  patterns;
};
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
function yieldingEngine(engine, cache, construct) {
  let giving = false;
  const tried = /* @__PURE__ */ new Set();
  let since = 0;
  const turn = async () => {
    if (performance.now() - since < SLICE_MS) return;
    await pause();
    since = performance.now();
  };
  const yielding = {
    ...engine,
    createScanner(patterns) {
      if (giving) {
        const missing = patterns.filter((one) => typeof one === "string" && !cache.has(one) && !tried.has(one));
        if (missing.length) throw new Uncompiled(missing);
      }
      return engine.createScanner(patterns);
    }
  };
  let last = Promise.resolve();
  const run = (work) => {
    const mine = last.then(async () => {
      since = performance.now();
      for (; ; ) {
        let missing;
        giving = true;
        try {
          return work();
        } catch (error) {
          if (!(error instanceof Uncompiled)) throw error;
          missing = error.patterns;
        } finally {
          giving = false;
        }
        for (const pattern of missing) {
          tried.add(pattern);
          try {
            const regex = construct(pattern);
            regex.lastIndex = 0;
            regex.exec(SAMPLE);
            cache.set(pattern, regex);
          } catch {
          }
          await turn();
        }
      }
    });
    last = mine.catch(() => {
    });
    return mine;
  };
  return { engine: yielding, run };
}

export { yieldingEngine };
//# sourceMappingURL=chunk-CPH6OPWE.js.map
//# sourceMappingURL=chunk-CPH6OPWE.js.map