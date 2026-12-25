// Counts that do not depend on the machine: component renders per commit, listeners, observers, timers, frames.
(() => {
  const c = (window.__c = { commits: 0, ms: 0, renders: 0, by: {}, listeners: 0, observers: 0, timeouts: 0, intervals: new Set(), rafs: 0, long: [], events: [] });
  const RENDERED = new Set([0, 1, 11, 14, 15]);
  const nameOf = (f) => f.type?.displayName || f.type?.name || f.elementType?.displayName || f.type?.render?.name || f.type?.type?.name || "?";
  const walk = (fiber) => {
    for (let f = fiber; f; f = f.sibling) {
      if (RENDERED.has(f.tag) && (!f.alternate || f.flags & 1)) { c.renders++; const n = nameOf(f); c.by[n] = (c.by[n] || 0) + 1; }
      // an untouched subtree keeps the very same children: nothing in it ran
      if (f.child && (!f.alternate || f.child !== f.alternate.child)) walk(f.child);
    }
  };
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    supportsFiber: true, isDisabled: false, renderers: new Map(), checkDCE() {}, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {},
    inject() { return 1; },
    onCommitFiberRoot(_, root) { if (!window.__count) return; c.commits++; c.ms += root.current.actualDuration || 0; walk(root.current); },
  };
  const add = EventTarget.prototype.addEventListener, remove = EventTarget.prototype.removeEventListener;
  const live = new WeakMap();
  EventTarget.prototype.addEventListener = function (type, fn, opts) {
    // React's own root listeners are not an instance cost
    // only what outlives a component: listeners on its own elements go with them
    if (fn && (this === window || this === document || this === document.body || this === document.documentElement || this instanceof MediaQueryList || this === window.visualViewport)) { const set = live.get(this) ?? live.set(this, new Set()).get(this); const k = `${type}|${typeof opts === "boolean" ? opts : !!opts?.capture}`; let fns = [...set].find((x) => x.k === k && x.fn === fn); if (!fns) { set.add({ k, fn }); c.listeners++; } }
    return add.call(this, type, fn, opts);
  };
  EventTarget.prototype.removeEventListener = function (type, fn, opts) {
    const set = live.get(this); const k = `${type}|${typeof opts === "boolean" ? opts : !!opts?.capture}`;
    if (set) for (const x of set) if (x.k === k && x.fn === fn) { set.delete(x); c.listeners--; }
    return remove.call(this, type, fn, opts);
  };
  for (const name of ["ResizeObserver", "IntersectionObserver", "MutationObserver"]) {
    const Real = window[name];
    window[name] = class extends Real {
      observe(...a) { if (!this.__on) { this.__on = true; c.observers++; } return super.observe(...a); }
      disconnect() { if (this.__on) { this.__on = false; c.observers--; } return super.disconnect(); }
    };
  }
  const to = window.setTimeout.bind(window), iv = window.setInterval.bind(window), ci = window.clearInterval.bind(window), raf = window.requestAnimationFrame.bind(window);
  window.__raf0 = raf; window.__to0 = to;
  window.setTimeout = (f, ms, ...a) => to((...x) => { if (window.__count) c.timeouts++; f(...x); }, ms, ...a);
  window.setInterval = (f, ms, ...a) => { const id = iv(f, ms, ...a); c.intervals.add(id); return id; };
  window.clearInterval = (id) => { c.intervals.delete(id); ci(id); };
  window.requestAnimationFrame = (f) => { if (window.__count) c.rafs++; return raf(f); };
  new PerformanceObserver((l) => { for (const e of l.getEntries()) c.long.push(e.duration); }).observe({ type: "longtask" });
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) c.events.push(e.duration); }).observe({ type: "event", durationThreshold: 16 }); } catch {}
})();
