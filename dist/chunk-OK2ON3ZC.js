"use client";
// src/live/hug-core.ts
var WidthRatchet = class {
  current = null;
  below = false;
  since = 0;
  peak = 0;
  hold;
  shrunkAt = -Infinity;
  holdMs;
  tol;
  /** Room smaller than this is not given back: sub-pixel and font-load noise, not a digit. */
  shrinkTol;
  constructor(holdMs = 6e3, tol = 0.5, shrinkTol = tol) {
    this.holdMs = holdMs;
    this.hold = holdMs;
    this.tol = tol;
    this.shrinkTol = shrinkTol;
  }
  get width() {
    return this.current;
  }
  /** Feed the content's natural width; returns the width the box should have now. */
  observe(natural, now) {
    if (this.current == null || natural > this.current + this.tol) {
      if (this.current != null) {
        const since = now - this.shrunkAt;
        if (since < this.hold)
          this.hold = Math.min(this.hold * 2, this.holdMs * 8);
        else if (since > this.hold * 4) this.hold = this.holdMs;
      }
      this.current = natural;
      this.below = false;
      return natural;
    }
    if (natural >= this.current - this.shrinkTol) {
      this.below = false;
      return this.current;
    }
    if (!this.below) {
      this.below = true;
      this.since = now;
      this.peak = natural;
    } else this.peak = Math.max(this.peak, natural);
    return this.settle(now);
  }
  /** Apply a pending shrink whose hold has run out; returns the width to use. */
  settle(now) {
    if (this.current != null && this.below && now - this.since >= this.hold) {
      this.current = this.peak;
      this.shrunkAt = now;
      this.below = false;
    }
    return this.current ?? 0;
  }
  /** Milliseconds until a pending shrink is due, or null when nothing is waiting. */
  dueIn(now) {
    return this.below ? Math.max(0, this.since + this.hold - now) : null;
  }
};

export { WidthRatchet };
//# sourceMappingURL=chunk-OK2ON3ZC.js.map
//# sourceMappingURL=chunk-OK2ON3ZC.js.map