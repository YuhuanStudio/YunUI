"use client";
// src/lib/quiet-resize.ts
var watching = /* @__PURE__ */ new Map();
var sizes = /* @__PURE__ */ new Map();
var observer;
var type;
var paused = false;
var sizeOf = (entry) => {
  const box = entry.borderBoxSize?.[0];
  const inner = entry.contentRect;
  return `${box?.inlineSize ?? ""} ${box?.blockSize ?? ""} ${inner?.width ?? ""} ${inner?.height ?? ""}`;
};
function resume() {
  paused = false;
  watching.forEach((_, element) => observer.observe(element));
}
function report(entries) {
  const jobs = /* @__PURE__ */ new Map();
  for (const entry of entries) {
    const size = sizeOf(entry);
    if (sizes.get(entry.target) === size) continue;
    sizes.set(entry.target, size);
    watching.get(entry.target)?.forEach((run) => jobs.set(run, [...jobs.get(run) ?? [], entry]));
  }
  if (!jobs.size) return;
  if (!paused) {
    paused = true;
    observer.disconnect();
    requestAnimationFrame(resume);
  }
  jobs.forEach((own, run) => run(own));
}
function watchSizes(elements, run) {
  if (type !== ResizeObserver) {
    type = ResizeObserver;
    observer = new ResizeObserver(report);
    paused = false;
  }
  const seen = observer;
  for (const element of elements) {
    const runs = watching.get(element);
    if (runs) runs.add(run);
    else watching.set(element, /* @__PURE__ */ new Set([run]));
    sizes.delete(element);
    seen.unobserve?.(element);
    seen.observe(element);
  }
  return () => {
    for (const element of elements) {
      const runs = watching.get(element);
      runs?.delete(run);
      if (runs?.size) continue;
      watching.delete(element);
      sizes.delete(element);
      seen.unobserve?.(element);
    }
  };
}

export { watchSizes };
//# sourceMappingURL=chunk-2MWQTAVG.js.map
//# sourceMappingURL=chunk-2MWQTAVG.js.map