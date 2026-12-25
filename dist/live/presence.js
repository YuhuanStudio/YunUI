"use client";
import { jsx } from 'react/jsx-runtime';
import { useState, useRef, useEffect } from 'react';
import { cn } from '../lib/cn.js';
import { mayAnimate } from './burst-core.js';
import { reducedMotion } from './ticker.js';

function Presence({ show, exitMs = 120, adaptive = false, className, children }) {
  const [mounted, setMounted] = useState(show);
  const [prev, setPrev] = useState(show);
  const [still, setStill] = useState(false);
  if (prev !== show) {
    setPrev(show);
    setStill(adaptive && !mayAnimate());
  }
  const last = useRef(children);
  if (show) last.current = children;
  useEffect(() => {
    if (show) {
      setMounted(true);
      return;
    }
    if (reducedMotion() || still) {
      setMounted(false);
      return;
    }
    const id = setTimeout(() => setMounted(false), exitMs);
    return () => clearTimeout(id);
  }, [show, exitMs, still]);
  if (!show && (!mounted || still)) return null;
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-yunui": "presence",
      "data-state": show ? "open" : "closing",
      className: cn(show ? still ? "" : "motion-enter" : "motion-exit pointer-events-none", className),
      children: last.current
    }
  );
}

export { Presence };
//# sourceMappingURL=presence.js.map
//# sourceMappingURL=presence.js.map