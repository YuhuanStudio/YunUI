"use client";
import { mayAnimate } from './chunk-PANQES6E.js';
import { reducedMotion } from './chunk-OCJQC4E6.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState, useRef, useEffect } from 'react';
import { jsx } from 'react/jsx-runtime';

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
//# sourceMappingURL=chunk-XF4ETK5B.js.map
//# sourceMappingURL=chunk-XF4ETK5B.js.map