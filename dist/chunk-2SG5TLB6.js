"use client";
import { mayAnimate } from './chunk-H7JHZ2NQ.js';
import { reducedMotion } from './chunk-4DE6DA7N.js';
import { cn } from './chunk-HB7CGNBN.js';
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
//# sourceMappingURL=chunk-2SG5TLB6.js.map
//# sourceMappingURL=chunk-2SG5TLB6.js.map