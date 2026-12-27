"use client";

import { useIsomorphicLayoutEffect } from "./motion-env";

/**
 * While a menu, select or dialog is open Radix sets `pointer-events: none` on the body. That is inherited, so every
 * element of the host's page was styled again, twice (open and close): 27 000 elements and 0.3 s in all on a table of a
 * thousand rows on a slow machine. Meanwhile the body's children say the `auto` they already had, so the change ends
 * there; what covers the page takes the clicks instead: the dialog's scrim, or the shield.
 * Written on the elements, not as a rule: `[mark] > *` alone has the browser look at the whole page again.
 */
const STILL_BODY = "data-yunui-still-body";
let holders = 0;
let held: HTMLElement[] = [];
function hold() {
    holders += 1;
    if (holders > 1) return;
    // Radix's scroll lock makes the body `position: relative`, and the browser then walks the paint tree of the whole
    // page. That only keeps absolutely placed things still while a scrollbar goes: with none that takes room, and a
    // body the host has not positioned, it is left static (the rule in yunui.css). Asked before the lock is on.
    if (window.innerWidth === document.documentElement.clientWidth && (getComputedStyle(document.body).position || "static") === "static") {
        document.body.setAttribute(STILL_BODY, "");
    }
    held = Array.from(document.body.children).filter((el): el is HTMLElement => el instanceof HTMLElement && !el.style.pointerEvents && getComputedStyle(el).pointerEvents === "auto");
    for (const el of held) el.style.pointerEvents = "auto";
}
function release() {
    holders -= 1;
    if (holders > 0) return;
    for (const el of held) el.style.pointerEvents = "";
    held = [];
    document.body.removeAttribute(STILL_BODY);
}
export function useCalmPage(): void {
    useIsomorphicLayoutEffect(() => {
        hold();
        // Radix puts the body back a little later than this ends; let go first, the change would come through.
        return () => void setTimeout(release, 300);
    }, []);
}

/** An unseen sheet over the page, under the open panel: a press beside the panel shuts it and reaches nothing else. */
export function PageShield() {
    useCalmPage();
    useIsomorphicLayoutEffect(() => {
        const shield = document.createElement("div");
        shield.setAttribute("aria-hidden", "true");
        shield.setAttribute("data-yunui-shield", "");
        // The same layer as `panelClass`; the panel is added later, so it lies above.
        shield.style.cssText = "position:fixed;inset:0;z-index:50;pointer-events:auto";
        let touched = false;
        shield.addEventListener("pointerdown", (event) => {
            touched = event.pointerType !== "mouse";
        });
        document.body.append(shield);
        return () => {
            if (!touched) return shield.remove();
            // A finger's click comes after it is lifted, when the panel is shut: without this it pressed what lay below.
            shield.addEventListener("click", (event) => {
                event.stopPropagation();
                shield.remove();
            });
            setTimeout(() => shield.remove(), 500);
        };
    }, []);
    return null;
}
