"use client";
import { copyToClipboard } from './chunk-KCOW537J.js';
import { useState, useRef, useCallback, useEffect } from 'react';

function useCopy(ms = 2e3, { revertFailed = false } = {}) {
  const [state, setState] = useState("idle");
  const request = useRef(0);
  const timer = useRef(void 0);
  const reset = useCallback(() => {
    request.current += 1;
    clearTimeout(timer.current);
    setState("idle");
  }, []);
  useEffect(() => () => {
    request.current += 1;
    clearTimeout(timer.current);
  }, []);
  const copy = useCallback(async (what) => {
    reset();
    const id = request.current;
    let done = true;
    try {
      if (typeof what === "string") done = await copyToClipboard(what);
      else await what();
    } catch {
      done = false;
    }
    if (id !== request.current) return done;
    setState(done ? "copied" : "failed");
    timer.current = setTimeout(() => setState((now) => now === "copied" || revertFailed ? "idle" : now), ms);
    return done;
  }, [ms, reset, revertFailed]);
  return { state, copy, reset };
}

export { useCopy };
//# sourceMappingURL=chunk-SYYXWRZU.js.map
//# sourceMappingURL=chunk-SYYXWRZU.js.map