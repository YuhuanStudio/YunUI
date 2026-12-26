"use client";
import { useEffect, useLayoutEffect } from 'react';

// src/lib/motion-env.ts
var useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
var QUERY = "(prefers-reduced-motion: reduce)";
var asked = 0;
var watchers = /* @__PURE__ */ new Set();
var prefersReducedMotion = () => typeof window !== "undefined" && (asked > 0 || window.matchMedia?.(QUERY).matches === true);
function watchReducedMotion(changed) {
  const system = window.matchMedia?.(QUERY);
  watchers.add(changed);
  system?.addEventListener?.("change", changed);
  return () => {
    watchers.delete(changed);
    system?.removeEventListener?.("change", changed);
  };
}
var STILL = `:root{--enter-offset:0px;--enter-blur:0px;--pop-scale:1;--dur-base:100ms;--dur-slow:120ms;--dur-spring:120ms}
*,::before,::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;transition-property:transform,translate,scale,rotate,opacity,width,height,max-height,grid-template-rows!important;scroll-behavior:auto!important}
[id^="dyunui-mermaid-"] *,.yunui-mn,.yunui-mn-strip{transition:none!important}
.motion-enter,.motion-exit,.motion-pop,.motion-collapse,.yunui-fade-in{animation-duration:var(--dur-fast)!important;transition-duration:var(--dur-fast)!important}`;
var sheet;
function askForLessMotion() {
  const change = (by) => {
    const before = asked > 0;
    asked += by;
    if (asked > 0 === before) return;
    try {
      if (!sheet) (sheet = new CSSStyleSheet()).replaceSync(STILL);
      const others = document.adoptedStyleSheets.filter((each) => each !== sheet);
      document.adoptedStyleSheets = asked > 0 ? [...others, sheet] : others;
    } catch {
    }
    watchers.forEach((tell) => tell());
  };
  change(1);
  return () => change(-1);
}

export { askForLessMotion, prefersReducedMotion, useIsomorphicLayoutEffect, watchReducedMotion };
//# sourceMappingURL=chunk-DTKNU54Y.js.map
//# sourceMappingURL=chunk-DTKNU54Y.js.map