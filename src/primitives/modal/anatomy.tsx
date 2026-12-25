"use client";

import { useEffect, useRef, type RefObject } from "react";
import { isComposingKey } from "../../lib/composing";

// One anatomy for Dialog, Modal, ConfirmModal, Sheet and CommandPalette: the same scrim, a 48px header with a
// 14px title, an IconAction `md` to close, 20px around the body, buttons at the right of the footer.
export const scrimClass = "bg-black/40";
export const headerClass = "flex min-h-12 shrink-0 items-center gap-3 px-5 py-2";
export const titleClass = "m-0 text-sm font-semibold leading-5";
export const subtitleClass = "m-0 text-xs leading-4 text-muted-foreground";
/** A hairline shows only where content scrolls under it or a footer closes the body. */
export const headerLineClass = (on: boolean) => (on ? "border-b border-hairline" : "border-b border-transparent");
export const footerClass = "flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-hairline px-5 py-3";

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
        const onKey = (event: KeyboardEvent) => {
            if (event.key !== "Escape" || isComposingKey(event) || layers[layers.length - 1] !== layer) return;
            const target = event.target instanceof Element ? event.target : null;
            if (target && target !== document.body && target !== document.documentElement) {
                if (panel.current && !panel.current.contains(target)) return;
                if (target.closest('[aria-haspopup][aria-expanded="true"], [role="combobox"][aria-expanded="true"], [role="menu"]')) return;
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
