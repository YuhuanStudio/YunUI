"use client";
const browserClock = {
  now: () => performance.now(),
  request: (cb) => requestAnimationFrame(cb),
  cancel: (id) => cancelAnimationFrame(id)
};
class Ticker {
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
}
const ticker = new Ticker();
const reducedMotion = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { Ticker, browserClock, reducedMotion, ticker };
//# sourceMappingURL=ticker.js.map
//# sourceMappingURL=ticker.js.map