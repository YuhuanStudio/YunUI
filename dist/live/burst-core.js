"use client";
import { reducedMotion } from './ticker.js';

class BurstGovernor {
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
}
const governor = new BurstGovernor();
const mayAnimate = () => !reducedMotion() && governor.permit(performance.now());

export { BurstGovernor, governor, mayAnimate };
//# sourceMappingURL=burst-core.js.map
//# sourceMappingURL=burst-core.js.map