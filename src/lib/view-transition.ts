"use client";

import { useCallback } from "react";
import { flushSync } from "react-dom";
import { prefersReducedMotion } from "./motion-env";
import { holdTransitions } from "./theme-still";

export type ViewTransitionKind = "page" | "theme";

type StartViewTransition = (update: () => void | Promise<void>) => { finished: Promise<void> };

/**
 * Run a synchronous DOM-changing `update` (typically a React state change). `page` goes through
 * `document.startViewTransition` where it exists: the outgoing page leaves in 120 ms and the incoming one does the
 * soft entrance. `theme` changes at once, with no fade of the page or of any element. Without the API, or under
 * `prefers-reduced-motion`, `update` simply runs. `flushSync` makes React commit inside the snapshot callback.
 * Resolves when the transition has finished.
 */
export async function runViewTransition(update: () => void, kind: ViewTransitionKind = "page"): Promise<void> {
    const doc = typeof document === "undefined" ? undefined : document;
    if (kind === "theme" && doc) holdTransitions();
    const start = (doc as (Document & { startViewTransition?: StartViewTransition }) | undefined)?.startViewTransition;
    if (kind === "theme" || !doc || typeof start !== "function" || prefersReducedMotion()) {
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
