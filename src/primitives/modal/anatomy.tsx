"use client";

import { useEffect, useRef, type RefObject } from "react";
import { isComposingKey } from "../../lib/composing";

// One anatomy for Dialog, Modal, ConfirmModal, Sheet and CommandPalette: the same scrim, 20px around, a 16px
// title with the close button level with it, the words under it, buttons at the right. Space separates the parts, and
// there are no lines: what is scrolled under the title fades out there.
export const scrimClass = "bg-black/40";
export const headerClass = "flex shrink-0 items-start gap-2 px-5 pb-1 pt-4";
// `anywhere`, not `break-words`: only it lets a file name without spaces count as narrow inside a flex row
export const titleClass = "m-0 min-w-0 [overflow-wrap:anywhere] text-base font-semibold leading-7";
export const subtitleClass = "m-0 min-w-0 [overflow-wrap:anywhere] text-ui leading-5 text-muted-foreground";
/** For the scrolling body: its top edge fades while content is under the title. */
export const underTitleClass = (on: boolean) => (on ? "yunui-under-fade" : "");
/** The body's top padding: with a description in the head, 12px stand between it and the body (the head has 4). */
export const bodyTopClass = (described: boolean) => (described ? "pt-2" : "pt-1");
export const footerClass = "flex shrink-0 flex-wrap items-center justify-end gap-2 px-5 pb-5";

const layers: object[] = [];

/**
 * Escape for stacked overlays: only the topmost one answers. It stands back when the key comes from something
 * open above or inside it (an expanded combobox or menu, a portalled popover or lightbox).
 */
export function useLayerEscape(open: boolean, onEscape: () => void, panel: RefObject<HTMLElement | null>) {
    const handler = useRef(onEscape);
    handler.current = onEscape;
    useEffect(() => {
        if (!open) return;
        const layer = {};
        layers.push(layer);
        // the panel takes the focus a frame or more after it opens; until then a key comes from what had it before
        const opener = document.activeElement;
        const onKey = (event: KeyboardEvent) => {
            if (event.key !== "Escape" || isComposingKey(event) || layers[layers.length - 1] !== layer) return;
            // in a shadow root `event.target` is the host element; the path starts at what has the focus
            const from = event.composedPath()[0] ?? event.target;
            const target = from instanceof Element ? from : null;
            if (target && target !== document.body && target !== document.documentElement) {
                if (panel.current && !panel.current.contains(target) && target !== opener) return;
                // the palette's own field is an expanded combobox whose list is the layer itself
                const popup = target !== opener && target.closest('[aria-haspopup][aria-expanded="true"], [role="combobox"][aria-expanded="true"], [role="menu"]');
                if (popup && !popup.hasAttribute("data-layer-field")) return;
            }
            event.preventDefault();
            event.stopImmediatePropagation();
            handler.current();
        };
        document.addEventListener("keydown", onKey, true);
        return () => {
            document.removeEventListener("keydown", onKey, true);
            layers.splice(layers.indexOf(layer), 1);
        };
    }, [open, panel]);
}
