"use client";

// The open state, focus and keys of the small menus that stay light (account, language, theme): `DropdownMenu` would add
// about 30 KB gzipped to pages that load only one of these. Not exported from the package.
import { useEffect, useMemo, useRef, useState } from "react";
import { useDismissOnOutside, useLayerEscape } from "./hooks";
import { rovingIndex } from "./roving";

export function useMenu() {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const insideRefs = useMemo(() => [panelRef], []);

    /** Shut and give the focus back. Before a choice runs: a dialog it opens then returns focus to the trigger. */
    const close = () => {
        triggerRef.current?.focus();
        setOpen(false);
    };

    useDismissOnOutside(open, () => setOpen(false), rootRef, { escape: false, extraRefs: insideRefs });
    // WebKit does not focus a button on click, so the keys are heard on the window, not on the menu.
    useLayerEscape(open, close);

    useEffect(() => {
        if (!open) return;
        const items = () => Array.from(panelRef.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([aria-disabled="true"]), button:not(:disabled)') ?? []);
        // The panel is placed one commit later; focus the chosen row, else the first.
        const frame = requestAnimationFrame(() => {
            const all = items();
            (all.find((el) => el.matches('[aria-checked="true"], [aria-pressed="true"]')) ?? all[0])?.focus();
        });
        const onKey = (event: KeyboardEvent) => {
            // The panel is portalled: from the trigger, Tab goes on to what follows it.
            if (event.key === "Tab") return close();
            const all = items();
            const to = all.length ? rovingIndex(event.key, all.indexOf(document.activeElement as HTMLElement), all.length, "vertical") : null;
            if (to === null) return;
            event.preventDefault();
            event.stopPropagation();
            all[to]?.focus();
        };
        window.addEventListener("keydown", onKey, true);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("keydown", onKey, true);
        };
    }, [open]);

    return { open, setOpen, close, rootRef, triggerRef, panelRef };
}
