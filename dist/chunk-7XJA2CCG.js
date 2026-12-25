"use client";
// src/content/after-paint.ts
function afterPaint() {
  return new Promise((done) => {
    if (typeof requestAnimationFrame === "undefined") return done();
    const fallback = setTimeout(done, 100);
    requestAnimationFrame(() => setTimeout(() => {
      clearTimeout(fallback);
      done();
    }, 0));
  });
}

export { afterPaint };
//# sourceMappingURL=chunk-7XJA2CCG.js.map
//# sourceMappingURL=chunk-7XJA2CCG.js.map