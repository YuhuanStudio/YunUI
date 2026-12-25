import type Katex from "katex";

// KaTeX is most of the renderer's weight and most answers hold no formula, so it is fetched when one is there.
/** A promise React reads without suspending once it is settled. */
type Settled = Promise<typeof Katex | undefined> & { status?: "fulfilled"; value?: typeof Katex };
let pending: Settled | undefined;

/** Fetches KaTeX once. Resolves `undefined` when the chunk cannot be had; a later call tries again. */
export function loadMath(): Promise<typeof Katex | undefined> {
  if (pending) return pending;
  const load: Settled = import("katex").then(
    (module) => {
      load.status = "fulfilled";
      return (load.value = module.default);
    },
    () => {
      // the same answer for a while, so a render does not ask for the chunk again and again
      setTimeout(() => (pending = undefined), 10_000);
      return undefined;
    },
  );
  return (pending = load);
}

// A server has no download to spare: start at once, so what it renders from here on holds its formulas in one pass.
if (typeof window === "undefined") void loadMath();
