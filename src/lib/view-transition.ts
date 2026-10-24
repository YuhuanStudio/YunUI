"use client";

import { useCallback } from "react";
import { flushSync } from "react-dom";

export type ViewTransitionKind = "page" | "theme";

type StartViewTransition = (update: () => void | Promise<void>) => { finished: Promise<void> };

/**
 * Run a synchronous DOM-changing `update` (typically a React state change) inside
 * `document.startViewTransition` where it exists, so the old and new states cross-fade
 * (`page`: outgoing 120 ms, incoming does the soft entrance; `theme`: plain cross-fade with every
 * element transition switched off for the duration, so nothing flashes). Without the API, or
 * under `prefers-reduced-motion`, `update` simply runs. `flushSync` makes React commit inside the
 * snapshot callback. Resolves when the transition has finished.
 */
export async function runViewTransition(update: () => void, kind: ViewTransitionKind = "page"): Promise<void> {
    const doc = typeof document === "undefined" ? undefined : document;
    const start = (doc as (Document & { startViewTransition?: StartViewTransition }) | undefined)?.startViewTransition;
    const reduced =
        typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
    if (!doc || typeof start !== "function" || reduced) {
        if (kind === "theme" && doc) {
            // No snapshot to fade: still silence element transitions for the frame of the swap.
            doc.documentElement.dataset.yunuiVt = "theme";
            update();
            await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
            delete doc.documentElement.dataset.yunuiVt;
            return;
        }
        update();
        return;
    }
    const root = doc.documentElement;
    root.dataset.yunuiVt = kind;
    try {
        const transition = start.call(doc, () => {
            flushSync(update);
        });
        await transition.finished.catch(() => undefined);
    } finally {
        delete root.dataset.yunuiVt;
    }
}

/** `const { start } = useViewTransition(); start(() => setTheme("dark"), "theme")`. */
export function useViewTransition() {
    const start = useCallback((update: () => void, kind: ViewTransitionKind = "page") => runViewTransition(update, kind), []);
    return { start };
}
