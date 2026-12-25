"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

export interface AnimatedNumberProps {
  value: number;
  suffix?: string;
  /** Decimal places; trailing zeros are stripped (100.00 → 100). */
  decimals?: number;
  /**
   * Skip the animation and print `value` immediately.
   *
   * Left undefined, this turns itself on in the two cases where a spring is
   * wrong rather than merely unwanted: when the reader has asked for reduced
   * motion, and under a test runner. In jsdom nothing drives the animation
   * frame, so a spring never leaves 0 — a component that counted up would
   * assert as `"0"` forever, which is why Yunxin's copy of this carried its own
   * `NODE_ENV === "test"` escape hatch. Pass an explicit boolean to override.
   */
  immediate?: boolean;
  /**
   * Minimum time, in ms, between two value changes for the spring to run on the
   * second one. A value that updates faster than this (a polled metric) jumps
   * straight to its new value instead of springing, so digits never keep
   * moving. The first run on mount always springs. Default 5000; pass 0 to
   * always spring.
   */
  settleMs?: number;
}

/** True when a changed value should spring rather than jump. Pure, for tests. */
export function shouldSpring(lastChangeAt: number | null, now: number, settleMs: number) {
  return lastChangeAt === null || now - lastChangeAt >= settleMs;
}

/** Format once, the same way the live transform does. */
function format(value: number, decimals: number, suffix: string) {
  const numStr = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
  return Number(numStr).toString() + suffix;
}

/**
 * A number that springs from 0 up to `value` on mount. Later changes spring only when
 * they are at least `settleMs` apart; faster (polled) updates jump, so the digits are never
 * mid-flight. Tabular figures keep the width constant while it runs.
 * Starts at 0 on both server and client, so it is SSR-hydration safe.
 */
export function AnimatedNumber({
  value,
  suffix = "",
  decimals = 0,
  immediate,
  settleMs = 5000,
}: AnimatedNumberProps) {
  // Resolved after mount so the server and the first client render agree.
  // `process` is not declared in this DOM-only tsconfig, and the library must
  // not pull in @types/node just to read one env var — hence the guarded cast.
  const [autoImmediate, setAutoImmediate] = useState(() => {
    const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
    return env?.env?.NODE_ENV === "test";
  });
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAutoImmediate((was) => was || mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const skip = immediate ?? autoImmediate;

  const lastChangeAt = useRef<number | null>(null);
  const current = useRef(skip ? value : 0);
  const node = useRef<HTMLSpanElement>(null);
  // Rendered once; every later figure is written straight to the element, so a count-up costs no React render.
  const [initial] = useState(() => format(current.current, decimals, suffix));
  useLayoutEffect(() => {
    const draw = (v: number) => {
      current.current = v;
      if (node.current) node.current.textContent = format(v, decimals, suffix);
    };
    const now = Date.now();
    const animate = !skip && current.current !== value && shouldSpring(lastChangeAt.current, now, settleMs);
    // Mount counts as the first change: later updates inside settleMs jump.
    lastChangeAt.current = now;
    if (!animate) {
      draw(value);
      return;
    }
    // Ease-out count-up with requestAnimationFrame (no motion library).
    const from = current.current;
    draw(from);
    const start = performance.now();
    const duration = 900;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - start) / duration));
      draw(from + (value - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, skip, settleMs, decimals, suffix]);

  return <span ref={node} className="yunui-num">{initial}</span>;
}
