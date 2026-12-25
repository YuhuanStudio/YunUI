"use client";
// src/live/ticker.ts
var browserClock = {
  now: () => performance.now(),
  request: (cb) => requestAnimationFrame(cb),
  cancel: (id) => cancelAnimationFrame(id)
};
var Ticker = class {
  subs = /* @__PURE__ */ new Set();
  id = null;
  clock;
  constructor(clock = browserClock) {
    this.clock = clock;
  }
  get size() {
    return this.subs.size;
  }
  get running() {
    return this.id !== null;
  }
  subscribe(fn) {
    this.subs.add(fn);
    if (this.id === null) this.id = this.clock.request(this.frame);
    return () => {
      this.subs.delete(fn);
    };
  }
  frame = (t) => {
    this.id = null;
    if (!this.subs.size) return;
    for (const fn of [...this.subs]) fn(t);
    if (this.subs.size) this.id = this.clock.request(this.frame);
  };
};
var ticker = /* @__PURE__ */ new Ticker();
var reducedMotion = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { Ticker, browserClock, reducedMotion, ticker };
//# sourceMappingURL=chunk-4DE6DA7N.js.map
//# sourceMappingURL=chunk-4DE6DA7N.js.map