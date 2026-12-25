"use client";
// src/live/bar-core.ts
var clamp01 = (k) => k < 0 ? 0 : k > 1 ? 1 : k;
var BarModel = class {
  sample;
  sampleAt;
  drawn;
  lastFrame;
  settle;
  /** `settle`: the time constant (s) with which the drawn value closes on the latest sample. */
  constructor(value, now, settle = 0.06) {
    this.sample = this.drawn = clamp01(value);
    this.sampleAt = this.lastFrame = now;
    this.settle = settle;
  }
  /** A new real sample at `now` (ms). */
  push(value, now) {
    this.sample = clamp01(value);
    this.sampleAt = now;
    if (this.drawn > this.sample) this.drawn = this.sample;
  }
  /** Another request or phase: show `value` at once. */
  reset(value, now) {
    this.sample = this.drawn = clamp01(value);
    this.sampleAt = this.lastFrame = now;
  }
  /** The fraction to draw at frame time `now`: the latest sample, eased toward, never past. */
  frame(now) {
    const dt = Math.max(0, (now - this.lastFrame) / 1e3);
    this.lastFrame = now;
    if (this.sample > this.drawn) {
      const k = 1 - Math.exp(-dt / this.settle);
      this.drawn = Math.min(
        this.sample,
        this.drawn + (this.sample - this.drawn) * k
      );
    }
    return this.drawn;
  }
  get settled() {
    return Math.abs(this.drawn - this.sample) < 5e-4;
  }
};

export { BarModel };
//# sourceMappingURL=chunk-LD62N7KD.js.map
//# sourceMappingURL=chunk-LD62N7KD.js.map