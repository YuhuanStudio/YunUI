"use client";
import { useEffect, useLayoutEffect } from 'react';

// src/lib/motion-env.ts
var useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
var prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

export { prefersReducedMotion, useIsomorphicLayoutEffect };
//# sourceMappingURL=chunk-BOTAN3QO.js.map
//# sourceMappingURL=chunk-BOTAN3QO.js.map