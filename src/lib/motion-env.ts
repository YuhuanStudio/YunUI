import { useEffect, useLayoutEffect } from "react";

/** `useLayoutEffect` in a browser; on a server, where it only warns, `useEffect`. */
export const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const QUERY = "(prefers-reduced-motion: reduce)";

// The app's own "less motion" switch (`YunUIProvider reducedMotion`): how many providers ask for it now.
let asked = 0;
const watchers = new Set<() => void>();

/** Less motion is wanted: by the system or by the app. Read on every use, so a change applies live. */
export const prefersReducedMotion = () => typeof window !== "undefined" && (asked > 0 || window.matchMedia?.(QUERY).matches === true);

/** Calls back when either of the two changes. */
export function watchReducedMotion(changed: () => void) {
  const system = window.matchMedia?.(QUERY);
  watchers.add(changed);
  system?.addEventListener?.("change", changed);
  return () => {
    watchers.delete(changed);
    system?.removeEventListener?.("change", changed);
  };
}

// What the stylesheet does under the system's setting. Added only while the app asks: a rule for every element costs
// something on each page, so it is not in the stylesheet waiting for an attribute.
const STILL = `:root,:host{--enter-offset:0px;--enter-blur:0px;--pop-scale:1;--dur-base:100ms;--dur-slow:120ms;--dur-spring:120ms}
*,::before,::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;transition-property:transform,translate,scale,rotate,opacity,width,height,max-height,grid-template-rows!important;scroll-behavior:auto!important}
[id^="dyunui-mermaid-"] *,.yunui-mn,.yunui-mn-strip{transition:none!important}
.motion-enter,.motion-exit,.motion-pop,.motion-collapse,.yunui-fade-in{animation-duration:var(--dur-fast)!important;transition-duration:var(--dur-fast)!important}`;
let sheet: CSSStyleSheet | undefined;
/** Where the sheet stands, and for how many providers. */
const roots = new Map<DocumentOrShadowRoot, number>();

/**
 * The app asks for less motion until the returned function is called. A shadow root takes no rules from the document,
 * so those that hold YunUI components are named in `shadows`.
 */
export function askForLessMotion(shadows: readonly ShadowRoot[] = []) {
  const places: DocumentOrShadowRoot[] = [document, ...shadows];
  const change = (by: 1 | -1) => {
    const before = asked > 0;
    asked += by;
    for (const root of places) {
      const count = (roots.get(root) ?? 0) + by;
      if (count > 0) roots.set(root, count);
      else roots.delete(root);
      try {
        // a constructed sheet: no inline <style>, so a strict content security policy lets it through
        if (!sheet) (sheet = new CSSStyleSheet()).replaceSync(STILL);
        const others = root.adoptedStyleSheets.filter((each) => each !== sheet);
        root.adoptedStyleSheets = count > 0 ? [...others, sheet] : others;
      } catch { /* no constructed sheets: the movement made by scripts still stops */ }
    }
    if (asked > 0 !== before) watchers.forEach((tell) => tell());
  };
  change(1);
  return () => change(-1);
}
