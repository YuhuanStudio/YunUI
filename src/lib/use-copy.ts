"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { copyToClipboard } from "./clipboard";

export type CopyState = "idle" | "copied" | "failed";

/**
 * "Copied" for a moment after a copy. `copy` takes the text, or a function that writes it (a host's own
 * clipboard); a later press or `reset` drops the answer of an earlier one that is still on its way.
 */
export function useCopy(ms = 2000, { revertFailed = false }: { revertFailed?: boolean } = {}) {
  const [state, setState] = useState<CopyState>("idle");
  const request = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const reset = useCallback(() => {
    request.current += 1;
    clearTimeout(timer.current);
    setState("idle");
  }, []);
  useEffect(() => () => {
    request.current += 1;
    clearTimeout(timer.current);
  }, []);

  const copy = useCallback(async (what: string | (() => void | Promise<void>)) => {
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
    // A failure stays said until the next press, unless the caller only had a button to say it on.
    timer.current = setTimeout(() => setState((now) => (now === "copied" || revertFailed ? "idle" : now)), ms);
    return done;
  }, [ms, reset, revertFailed]);

  return { state, copy, reset };
}
