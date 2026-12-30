/** Gives the focus to a place on the page, also one that cannot take it by itself, without scrolling to it. */
export function focusTarget(target: HTMLElement) {
    if (!target.hasAttribute("tabindex")) {
        // focusable for this visit only, and with no ring around half the page
        const outline = target.style.outline;
        target.setAttribute("tabindex", "-1");
        target.style.outline = "none";
        target.addEventListener("blur", () => {
            target.removeAttribute("tabindex");
            target.style.outline = outline;
        }, { once: true });
    }
    target.focus({ preventScroll: true });
}
