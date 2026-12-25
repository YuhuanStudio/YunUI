/**
 * Resolves once the browser has had a chance to paint. Re-colouring code and re-drawing diagrams take tens of
 * milliseconds each; done in the same task as a theme switch or a press they are what the reader waits for.
 */
export function afterPaint(): Promise<void> {
  return new Promise((done) => {
    if (typeof requestAnimationFrame === "undefined") return done();
    // a frame that never comes (a hidden tab) must not hold the work back for ever
    const fallback = setTimeout(done, 100);
    requestAnimationFrame(() => setTimeout(() => { clearTimeout(fallback); done(); }, 0));
  });
}
