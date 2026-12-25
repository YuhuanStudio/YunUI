import { useEffect, useLayoutEffect } from "react";

/** `useLayoutEffect` in a browser; on a server, where it only warns, `useEffect`. */
export const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The reader asked for less motion. Read on every use, so a change in system settings applies live. */
export const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
