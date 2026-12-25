import { prefersReducedMotion } from "./motion-env";

/**
 * For a link to a place on the same page that should glide there. The library does not set `scroll-behavior` on the
 * host's page, so the link asks for it itself, for the length of its own jump: the browser still does the jump
 * (history, `:target` and focus as usual), and never under reduced motion.
 */
export function glide(event: { defaultPrevented: boolean; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean }) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (prefersReducedMotion()) return;
    const root = document.documentElement;
    const was = root.style.scrollBehavior;
    root.style.scrollBehavior = "smooth";
    // the jump starts right after the click's handlers; once started it keeps gliding
    window.setTimeout(() => (root.style.scrollBehavior = was), 0);
}
