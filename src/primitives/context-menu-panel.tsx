"use client";

// The floating half of `ContextMenu`: a `DropdownMenu` whose trigger is a point. Fetched late. Not exported.

import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "../lib/cn";
import { chain } from "../lib/lazy-overlay";
import { prefersReducedMotion, useIsomorphicLayoutEffect } from "../lib/motion-env";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "./dropdown-menu";
import type { ContextMenuProps } from "./context-menu";

/** Where a menu was asked for, and how. */
export type ContextMenuAt = { x: number; y: number; target: HTMLElement; area: HTMLElement; from: HTMLElement | null; keyed: boolean; held: boolean };

/** How long a finger rests before the menu comes, and how far it may wander. */
const HOLD_MS = 500;
const HOLD_SLOP = 8;

/** What needs its own press: a field in the menu. */
const TYPED = "input, textarea, select, [contenteditable]:not([contenteditable=false])";

/** A finger down: `fire` after it has rested. Returns how to give up; `stop` is told when it gives up by itself. */
export function watchHold(down: PointerEvent, stop: () => void, fire: () => boolean): () => void {
    const { clientX: x, clientY: y, pointerId } = down;
    const moved = (e: PointerEvent) => { if (e.pointerId === pointerId && Math.hypot(e.clientX - x, e.clientY - y) > HOLD_SLOP) stop(); };
    const up = (e: PointerEvent) => { if (e.pointerId === pointerId) stop(); };
    const off = () => {
        window.clearTimeout(timer);
        window.removeEventListener("pointermove", moved);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        window.removeEventListener("scroll", stop, true);
    };
    window.addEventListener("pointermove", moved);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("scroll", stop, true);
    const timer = window.setTimeout(() => {
        stop();
        if (!fire()) return;
        // Lifting the finger must not press what lies under it, nor give it the focus, which would shut the menu.
        const lifted = (e: Event) => e.preventDefault();
        const swallow = (click: Event) => { click.preventDefault(); click.stopPropagation(); };
        window.addEventListener("touchend", lifted, { capture: true, once: true, passive: false });
        window.addEventListener("click", swallow, { capture: true, once: true });
        window.addEventListener("pointerup", () => window.setTimeout(() => {
            window.removeEventListener("click", swallow, true);
            window.removeEventListener("touchend", lifted, true);
        }, 50), { capture: true, once: true });
    }, HOLD_MS);
    return off;
}

export function ContextMenuPanel({ at, open, change, released, className, contentProps, label, children }: {
    at: ContextMenuAt;
    open: boolean;
    change: (open: boolean) => void;
    /** False while the finger that asked for it has not been lifted. */
    released: React.RefObject<boolean>;
    className?: string;
    contentProps?: ContextMenuProps["contentProps"];
    label: string;
    children: React.ReactNode;
}) {
    const trigger = React.useRef<HTMLButtonElement>(null);
    const content = React.useRef<HTMLDivElement>(null);
    // Safari lets go of what is selected in the page whenever anything takes the focus, and "Copy" or "Quote" is about
    // just that: it is remembered before the menu takes the focus, and selected again after.
    const words = React.useRef<Range | null>(null);
    const select = () => {
        const selection = document.getSelection();
        if (!words.current?.startContainer.isConnected || !selection?.isCollapsed) return;
        selection.removeAllRanges();
        selection.addRange(words.current);
    };
    useIsomorphicLayoutEffect(() => {
        const selection = document.getSelection();
        words.current = selection?.rangeCount && !selection.isCollapsed ? selection.getRangeAt(0).cloneRange() : null;
        // asked for again while it is up: it goes there, and does not leave and come back
        const panel = content.current;
        if (open && panel) {
            const wrapper = panel.parentElement!;
            wrapper.style.transition = prefersReducedMotion() ? "" : "transform var(--dur-fast) var(--ease-standard)";
            panel.focus({ preventScroll: true });
            const timer = setTimeout(() => { wrapper.style.transition = ""; }, 200);
            return () => clearTimeout(timer);
        }
        if (!at.keyed) return change(true);
        // Opened as its own trigger opens it, so that the first row is chosen as for any key.
        trigger.current?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    }, [at]);
    // In a shadow root the page's styles stop at its edge: the menu is drawn inside it, the way `portal={false}` of
    // `DropdownMenuContent` is there for.
    const root = at.target.getRootNode();
    const shadow = typeof ShadowRoot !== "undefined" && root instanceof ShadowRoot ? root : null;
    return createPortal(
        <DropdownMenu open={open} onOpenChange={change} modal={false}>
            <DropdownMenuTrigger asChild>
                {/* design-ok: never seen or reached; it is where the menu is placed */}
                <button ref={trigger} type="button" tabIndex={-1} aria-label={label} data-yunui="context-point" style={{ position: "fixed", left: at.x, top: at.y, width: 0, height: 0, padding: 0, border: 0, opacity: 0, pointerEvents: "none" }} />
            </DropdownMenuTrigger>
            <DropdownMenuContent
                portal={!shadow}
                align="start"
                sideOffset={2}
                {...contentProps}
                ref={content}
                // the point it hangs on moves when it is asked for elsewhere
                updatePositionStrategy="always"
                // another press of the same button on the same thing is not a press outside
                onInteractOutside={chain(contentProps?.onInteractOutside, (event: Event & { detail: { originalEvent: Event & { button?: number } } }) => {
                    const { originalEvent } = event.detail;
                    if (at.area.contains(event.target as Node) && (originalEvent.type === "focusin" || originalEvent.button === 2)) event.preventDefault();
                })}
                className={cn("min-w-44", className, contentProps?.className)}
                onFocus={chain(contentProps?.onFocus, (event: React.FocusEvent) => {
                    if (!(event.target as HTMLElement).closest(TYPED)) select();
                })}
                // so does a press on a row
                onMouseDown={chain(contentProps?.onMouseDown, (event: React.MouseEvent) => {
                    if (!(event.target as HTMLElement).closest(TYPED)) event.preventDefault();
                })}
                // the finger that held is lifted over the menu: that is not a choice
                onPointerUpCapture={chain(contentProps?.onPointerUpCapture, (event: React.PointerEvent) => {
                    if (released.current) return;
                    released.current = true;
                    event.stopPropagation();
                })}
                onPointerDownCapture={chain(contentProps?.onPointerDownCapture, () => { released.current = true; })}
                onContextMenu={chain(contentProps?.onContextMenu, (event: React.MouseEvent) => event.preventDefault())}
                onCloseAutoFocus={chain(contentProps?.onCloseAutoFocus, (event: Event) => {
                    event.preventDefault();
                    const now = (at.target.getRootNode() as Document | ShadowRoot).activeElement;
                    // an item may have put the focus somewhere itself (a name being changed)
                    if (at.from?.isConnected && (!now || now === document.body || (event.target as Node).contains(now))) {
                        at.from.focus({ preventScroll: true });
                        select();
                    }
                })}
            >
                {children}
            </DropdownMenuContent>
        </DropdownMenu>,
        shadow ?? document.body,
    );
}
