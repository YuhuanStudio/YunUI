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
function onScreen(el, change) {
  if (typeof IntersectionObserver === "undefined") return () => {
  };
  const observer = new IntersectionObserver((entries) => change(entries[entries.length - 1].isIntersecting));
  observer.observe(el);
  return () => observer.disconnect();
}

export { Ticker, browserClock, onScreen, reducedMotion, ticker };
//# sourceMappingURL=chunk-OCJQC4E6.js.map
//# sourceMappingURL=chunk-OCJQC4E6.js.map