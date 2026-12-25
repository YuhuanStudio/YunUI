"use client";
// src/live/readout-core.ts
var READOUT_MS = 240;
var Readout = class {
  last = -Infinity;
  pending = null;
  minMs;
  constructor(minMs = READOUT_MS) {
    this.minMs = minMs;
  }
  /** A new sample: the value to draw now, or null when it has to wait (see `dueIn`). */
  offer(value, now) {
    if (now - this.last >= this.minMs) {
      this.last = now;
      this.pending = null;
      return value;
    }
    this.pending = { value };
    return null;
  }
  /** Draw immediately and restart the interval (another request, another phase). */
  jump(value, now) {
    this.last = now;
    this.pending = null;
    return value;
  }
  /** The waiting sample, once its interval is over. */
  flush(now) {
    if (!this.pending || now - this.last < this.minMs) return null;
    const { value } = this.pending;
    this.pending = null;
    this.last = now;
    return value;
  }
  /** Milliseconds until the waiting sample may be drawn, or null when none is waiting. */
  dueIn(now) {
    return this.pending ? Math.max(0, this.last + this.minMs - now) : null;
  }
};

export { READOUT_MS, Readout };
//# sourceMappingURL=chunk-IDKN3TCZ.js.map
//# sourceMappingURL=chunk-IDKN3TCZ.js.map