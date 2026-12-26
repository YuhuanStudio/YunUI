"use client";
import { reducedMotion } from './chunk-W2SXYN5U.js';

// src/live/burst-core.ts
var BurstGovernor = class {
  asks = [];
  windowMs;
  max;
  constructor(windowMs = 2e3, max = 2) {
    this.windowMs = windowMs;
    this.max = max;
  }
  /** May an animation start now? */
  permit(now) {
    this.asks = this.asks.filter((t) => now - t < this.windowMs);
    const calm = this.asks.length < this.max;
    this.asks.push(now);
    return calm;
  }
};
var governor = /* @__PURE__ */ new BurstGovernor();
var mayAnimate = () => !reducedMotion() && governor.permit(performance.now());

export { BurstGovernor, governor, mayAnimate };
//# sourceMappingURL=chunk-PVO34DIG.js.map
//# sourceMappingURL=chunk-PVO34DIG.js.map