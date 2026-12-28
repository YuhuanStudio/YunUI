"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { fetched } from "../chat/fetched";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { onDemand } from "../lib/on-demand";
import type { ContextMenuAt } from "./context-menu-panel";
import type { DropdownMenuContent } from "./dropdown-menu";

/** The menu itself comes when one is first asked for: a table of rows that nobody presses never pays for it. */
const fetchPanel = onDemand(() => import("./context-menu-panel"));
const Panel = fetched(() => import("./context-menu-panel").then((m) => m.ContextMenuPanel));

type Had = { value?: typeof import("./context-menu-panel") };
/** What keeps the browser's own menu: a place to type, a link, or `data-native-menu`. */
const NATIVE = "input, textarea, select, a[href], [contenteditable]:not([contenteditable=false]), [data-native-menu]";
const HOLDS_FOCUS = "button, [tabindex], a[href]";
/** What a menu can be said to speak for; it carries the line while the menu is open. */
const SPOKEN_FOR = "[data-context-row], [role=treeitem], [role=row], tr, li";

export interface ContextMenuProps {
    /**
     * The rows of the menu: the same `DropdownMenuItem`, `DropdownMenuSub`, checkbox and radio parts a `DropdownMenu`
     * takes. As a function it is asked for what was pressed, so one `ContextMenu` serves a whole list; `null` leaves the
     * browser's own menu there.
     */
    menu: React.ReactNode | ((target: HTMLElement) => React.ReactNode);
    /** The one element that is pressed. It takes the handlers and the ref; no wrapper is added. Left out with `at`. */
    children?: React.ReactElement;
    disabled?: boolean;
    /**
     * With `at`: whether the menu is there, for a host that decides itself when it comes. `onOpenChange(false)` is asked
     * for by Escape, a choice or a press elsewhere.
     */
    open?: boolean;
    /** Where it comes, in px of the window (`event.clientX` and `clientY`). */
    at?: { x: number; y: number };
    onOpenChange?: (open: boolean) => void;
    /** Classes of the panel, for its width. */
    className?: string;
    /**
     * What else goes on the panel: `data-*`, `style`, handlers, and what `DropdownMenuContent` takes. Prevent
     * `onCloseAutoFocus` to say yourself where the focus goes when the menu has gone.
     */
    contentProps?: Omit<React.ComponentPropsWithoutRef<typeof DropdownMenuContent>, "children" | "forceMount"> & { [data: `data-${string}`]: string | number | boolean | undefined };
    /** @defaultValue "Context menu" */
    labels?: { menu?: string };
}

/**
 * A menu that comes where something is pressed: with the other button, by holding a finger on it, or with Shift+F10 or
 * the Menu key while it has the focus. It is a `DropdownMenu` at a point, so the items are written once and serve a
 * row's "more" button too. The row it was opened on keeps the line at its left until the menu has gone.
 *
 * A host with presses of its own gives `open`, `at` and `onOpenChange` and no children:
 * `<ContextMenu open={!!point} at={point} onOpenChange={() => setPoint(undefined)} menu={…} />`.
 */
export const ContextMenu = React.forwardRef<HTMLElement, ContextMenuProps & Omit<React.HTMLAttributes<HTMLElement>, "children">>(
    ({ menu, children, disabled = false, open: asked, at: point, onOpenChange, className, contentProps, labels, onContextMenu, onKeyDown, onPointerDown, ...props }, ref) => {
        const [at, setAt] = React.useState<ContextMenuAt | null>(null);
        const [open, setOpen] = React.useState(false);
        const marked = React.useRef<Element | null>(null);
        const holding = React.useRef<(() => void) | null>(null);
        const content = at ? (typeof menu === "function" ? menu(at.target) : menu) : null;

        const released = React.useRef(true);
        useIsomorphicLayoutEffect(() => {
            if (open && at?.held) released.current = false;
        }, [open, at]);

        /** The pressed words were selected before the press: they are the reader's, and keep the browser's menu. */
        const chosen = React.useRef(false);
        const selected = (target: HTMLElement) => {
            const selection = target.ownerDocument.getSelection();
            return !!selection && !selection.isCollapsed && selection.containsNode(target, true);
        };

        const unmark = () => {
            marked.current?.removeAttribute("data-menu-for");
            marked.current = null;
        };
        const change = (next: boolean) => {
            if (next === open) return;
            setOpen(next);
            if (!next) unmark();
            // the host that opened it knows
            if (next !== asked) onOpenChange?.(next);
        };
        const stopHold = () => {
            holding.current?.();
            holding.current = null;
        };
        React.useEffect(() => () => { stopHold(); unmark(); }, []);
        // where there is a finger to hold, the gesture has to be here before it lands
        React.useEffect(() => { if (!disabled && window.matchMedia?.("(any-pointer: coarse)").matches) void fetchPanel(); }, [disabled]);

        /** True when there is a menu for what was pressed. */
        const show = (area: HTMLElement, target: HTMLElement, x: number, y: number, how: "pointer" | "key" | "hold") => {
            if (disabled) return false;
            if (typeof menu === "function" ? menu(target) == null : menu == null) return false;
            unmark();
            const row = target.closest(SPOKEN_FOR);
            if (row && area.contains(row)) {
                marked.current = row;
                row.setAttribute("data-menu-for", "");
            }
            void fetchPanel();
            const active = (area.getRootNode() as Document | ShadowRoot).activeElement as HTMLElement | null;
            // what was pressed, if it can hold the focus: WebKit does not give a button the focus for a press
            const own = target.closest<HTMLElement>(HOLDS_FOCUS);
            const from = own && area.contains(own) ? own : active;
            setAt({ x, y, target, area, from: from && from !== area.ownerDocument.body ? from : null, keyed: how === "key", held: how === "hold" });
            return true;
        };

        // where it stands in the page, so that a menu asked for in a shadow root is drawn there
        const place = React.useRef<HTMLSpanElement>(null);
        const x = point?.x;
        const y = point?.y;
        React.useEffect(() => {
            if (asked === undefined) return;
            const here = place.current;
            if (!asked || x === undefined || y === undefined || !here || disabled) return setOpen(false);
            void fetchPanel();
            const active = (here.getRootNode() as Document | ShadowRoot).activeElement as HTMLElement | null;
            setAt((was) => ({ x, y, target: here, area: here, from: was && open ? was.from : active && active !== here.ownerDocument.body ? active : null, keyed: false, held: false }));
        }, [asked, x, y, disabled]); // eslint-disable-line react-hooks/exhaustive-deps

        const own: React.HTMLAttributes<HTMLElement> = {
            onContextMenu: (event) => {
                onContextMenu?.(event);
                if (event.defaultPrevented) return;
                const target = event.target as HTMLElement;
                // a finger that rested long enough has its menu already; some browsers send this as well
                if (holding.current === null && at?.held && open) return event.preventDefault();
                stopHold();
                const theirs = chosen.current;
                chosen.current = false;
                if (target.closest(NATIVE) || theirs) return;
                if (!show(event.currentTarget, target, event.clientX, event.clientY, "pointer")) return;
                event.preventDefault();
                // Safari selects the word under the other button before this: the menu is not about that word
                if (selected(target)) target.ownerDocument.getSelection()?.removeAllRanges();
            },
            onKeyDown: (event) => {
                onKeyDown?.(event);
                if (event.defaultPrevented || !(event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey))) return;
                const target = event.target as HTMLElement;
                if (!event.currentTarget.contains(target)) return;
                const box = target.getBoundingClientRect();
                const rtl = getComputedStyle(target).direction === "rtl";
                const x = rtl ? box.right - 24 : box.left + 24;
                if (show(event.currentTarget, target, x, Math.min(box.bottom, window.innerHeight - 8), "key")) event.preventDefault();
            },
            onPointerDown: (event) => {
                onPointerDown?.(event);
                chosen.current = selected(event.target as HTMLElement);
                stopHold();
                // the other button or a finger may ask for the menu: have it on the way
                if (event.button === 2 || event.pointerType !== "mouse") void fetchPanel();
                if (event.defaultPrevented || event.pointerType === "mouse" || !event.isPrimary || disabled) return;
                const area = event.currentTarget;
                const target = event.target as HTMLElement;
                if (target.closest(NATIVE)) return;
                const { clientX: x, clientY: y } = event;
                // had since the screen was found to be touched; before that there is nothing to hold for
                const found = (fetchPanel() as Had).value;
                if (found) holding.current = found.watchHold(event.nativeEvent, stopHold, () => show(area, target, x, y, "hold"));
            },
        };

        return (
            <>
                {asked !== undefined && <span ref={place} hidden />}
                {children && (
                    <Slot
                        ref={ref as React.Ref<HTMLElement>}
                        {...props}
                        {...own}
                        data-context-area=""
                    >
                        {children}
                    </Slot>
                )}
                {at && (
                    <Panel open={open} change={change} at={at} released={released} className={className} contentProps={contentProps} label={labels?.menu ?? "Context menu"}>
                        {content}
                    </Panel>
                )}
            </>
        );
    },
);
ContextMenu.displayName = "ContextMenu";
