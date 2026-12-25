import { onDemand } from "../lib/on-demand";

/** KaTeX, most of the renderer's weight. Most answers hold no formula. */
export const loadMath = onDemand(() => import("katex").then((module) => module.default));
