import { onDemand } from "../lib/on-demand";

/** Reading HTML needs a whole HTML parser. Most answers hold none. */
export const loadHtml = onDemand(() => import("rehype-raw").then((module) => module.default));

/** A tag, a comment or a declaration: not a lone "<" in "a < b". */
export const HTML = /<[A-Za-z!/?]/;
