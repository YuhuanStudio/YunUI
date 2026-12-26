"use client";
// src/lib/relative-clock.ts
var EVERY = 15e3;
var all = /* @__PURE__ */ new Map();
var inView = /* @__PURE__ */ new Set();
var timer;
var view;
var language;
var paintSeen = () => inView.forEach((el) => all.get(el)?.());
var onShown = () => {
  if (!document.hidden) paintSeen();
};
function arm() {
  if (inView.size && timer === void 0) timer = setInterval(() => {
    if (!document.hidden) paintSeen();
  }, EVERY);
  else if (!inView.size && timer !== void 0) {
    clearInterval(timer);
    timer = void 0;
  }
}
function watchTime(el, paint) {
  if (!all.size) {
    if (typeof IntersectionObserver !== "undefined") {
      view = new IntersectionObserver((entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) inView.delete(target);
          else if (all.has(target)) {
            inView.add(target);
            all.get(target)();
          }
        }
        arm();
      });
    }
    language = typeof MutationObserver === "undefined" ? void 0 : new MutationObserver(() => all.forEach((each) => each()));
    language?.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    document.addEventListener("visibilitychange", onShown);
  }
  all.set(el, paint);
  if (view) view.observe(el);
  else inView.add(el);
  paint();
  arm();
  return () => {
    all.delete(el);
    inView.delete(el);
    view?.unobserve(el);
    arm();
    if (all.size) return;
    view?.disconnect();
    view = void 0;
    language?.disconnect();
    document.removeEventListener("visibilitychange", onShown);
  };
}

export { watchTime };
//# sourceMappingURL=chunk-E5PTLOZQ.js.map
//# sourceMappingURL=chunk-E5PTLOZQ.js.map