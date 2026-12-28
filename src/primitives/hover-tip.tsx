"use client";

import { cloneElement, useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type FocusEvent, type MouseEvent, type PointerEvent, type ReactElement, type ReactNode } from "react";
import { createPortal, flushSync } from "react-dom";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { TooltipBubble } from "./tooltip-bubble";

// A tooltip that is not there until it is wanted. A Radix tooltip around every icon button was nineteen
// components drawn again on each render of the page; at rest this is the element itself and nothing else.
// The bubble is the same Radix content, mounted for the one element under the pointer, hung on an unseen box
// laid over it, beside it in the tree so the element is never remounted. Not exported from the package.

/** When a bubble was last put away: the neighbour entered within this moment opens at once, as Radix does. */
const SKIP_MS = 300;
/** Long enough to carry the pointer from the element onto its bubble. */
const LEAVE_MS = 80;
let closedAt = 0;

// Where the pointer was before the event in hand, in the window. WebKit reports a move after a scroll although the
// pointer has not moved; only the whole page can tell that apart. One listener for the document, there while a
// tooltip could open, keeping four numbers.
let atX = NaN, atY = NaN, wasX = NaN, wasY = NaN;
let watchers = 0;
function note(event: globalThis.PointerEvent) {
    wasX = atX;
    wasY = atY;
    atX = event.clientX;
    atY = event.clientY;
}
function watchPointer() {
    if (!watchers++) document.addEventListener("pointermove", note, { capture: true, passive: true });
    return () => {
        if (--watchers) return;
        document.removeEventListener("pointermove", note, true);
        atX = atY = wasX = wasY = NaN;
    };
}
/** The pointer itself moved: not the page under it. */
function moved(event: PointerEvent<HTMLElement>) {
    if (event.movementX || event.movementY) return true;
    // an event made by a script has no place
    if (!event.clientX && !event.clientY) return true;
    return event.clientX !== wasX || event.clientY !== wasY;
}

type BubbleProps = Omit<ComponentProps<typeof TooltipBubble>, "content">;
export type HoverTipOptions = BubbleProps & {
    content: ReactNode;
    delay?: number;
    /** The bubble says more than the element's own name: tie it to the element for assistive technology. */
    describes?: boolean;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
};
type Target = { element: HTMLElement; now: boolean };

/**
 * The handlers an element needs to have a tooltip, and the tooltip itself once it is wanted. At rest it holds
 * one piece of state; timers and the Radix parts belong to the bubble, which is not there yet.
 * Put `tip` beside the element, before it.
 *
 * The delay starts when the pointer moves over the element, never because the element came under a resting pointer
 * (a row that went, a list that scrolled), and not after a press there until the pointer has left and come back.
 */
export function useHoverTip({ open, ...options }: HoverTipOptions) {
    const [target, setTarget] = useState<Target | null>(null);
    const element = useRef<HTMLElement | null>(null);
    /** Waiting for a move: set on entering, spent by the move or a press. */
    const armed = useRef(true);
    useEffect(watchPointer, []);
    const on = {
        onPointerEnter: (event: PointerEvent<HTMLElement>) => {
            element.current = event.currentTarget;
            armed.current = true;
        },
        onPointerMove: (event: PointerEvent<HTMLElement>) => {
            if (!armed.current || event.pointerType === "touch" || !moved(event)) return;
            armed.current = false;
            element.current = event.currentTarget;
            setTarget({ element: event.currentTarget, now: false });
        },
        onPointerDown: () => {
            armed.current = false;
        },
        onFocus: (event: FocusEvent<HTMLElement>) => {
            element.current = event.currentTarget;
            // focus a press left behind shows nothing: only focus the reader can see
            let pressed = false;
            try {
                pressed = event.currentTarget.matches(":focus:not(:focus-visible)");
            } catch {
                // an engine without the selector: any focus will do
            }
            if (!pressed) setTarget({ element: event.currentTarget, now: true });
        },
        // a host that opens it itself (a press, on a touch screen) has to say from where
        onClickCapture: open === undefined ? undefined : (event: MouseEvent<HTMLElement>) => { element.current = event.currentTarget; },
    };
    const at = target?.element ?? (open ? element.current : null);
    const tip = at ? <Bubble {...options} element={at} now={target?.now ?? true} open={open} gone={() => setTarget(null)} /> : null;
    return { on, tip };
}

/** The bubble of one element, from the moment it is wanted until it is put away. */
function Bubble({ element, now, gone, content, delay = 300, describes = false, open, onOpenChange, ...bubble }: HoverTipOptions & { element: HTMLElement; now: boolean; gone: () => void }) {
    const [own, setOwn] = useState(false);
    const shown = open ?? own;
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const anchor = useRef<HTMLSpanElement>(null);
    const latest = useRef({ shown, onOpenChange, gone });
    latest.current = { shown, onOpenChange, gone };

    const set = useRef((next: boolean) => {
        clearTimeout(timer.current);
        const { shown: was, onOpenChange: tell, gone: done } = latest.current;
        if (next !== was) {
            if (!next) closedAt = Date.now();
            latest.current.shown = next;
            setOwn(next);
            tell?.(next);
        }
        if (!next) done();
    }).current;

    useLayoutEffect(() => {
        if (latest.current.shown) return;
        if (now) set(true);
        else timer.current = setTimeout(() => set(true), Date.now() - closedAt < SKIP_MS ? 0 : delay);
        return () => clearTimeout(timer.current);
    }, [element, now, delay, set]);

    useLayoutEffect(() => {
        const leave = () => {
            if (!latest.current.shown) return set(false);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => set(false), LEAVE_MS);
        };
        const stay = () => clearTimeout(timer.current);
        const close = () => set(false);
        element.addEventListener("pointerenter", stay);
        element.addEventListener("pointerleave", leave);
        element.addEventListener("pointerdown", close);
        element.addEventListener("blur", close);
        // anything scrolling moves the element from under its bubble
        window.addEventListener("scroll", close, { capture: true, passive: true });
        // Radix gives Escape to the layer on top, and a bubble is one: a popover under it would stay. The bubble goes
        // before Radix hears the key, and takes nothing.
        const escape = (event: KeyboardEvent) => { if (event.key === "Escape" && latest.current.shown) flushSync(close); };
        window.addEventListener("keydown", escape, true);
        return () => {
            window.removeEventListener("keydown", escape, true);
            element.removeEventListener("pointerenter", stay);
            element.removeEventListener("pointerleave", leave);
            element.removeEventListener("pointerdown", close);
            element.removeEventListener("blur", close);
            window.removeEventListener("scroll", close, true);
        };
    }, [element, set]);

    useEffect(() => {
        const id = anchor.current?.getAttribute("aria-describedby");
        if (!shown || !describes || !id) return;
        element.setAttribute("aria-describedby", id);
        return () => element.removeAttribute("aria-describedby");
    });

    if (!shown) return null;
    const box = element.getBoundingClientRect();
    return (
        <TooltipPrimitive.Provider delayDuration={0}>
            <TooltipPrimitive.Root open onOpenChange={(next) => !next && set(false)}>
                {createPortal(
                    <TooltipPrimitive.Trigger asChild>
                        <span ref={anchor} aria-hidden="true" tabIndex={-1} style={{ position: "fixed", left: box.left, top: box.top, width: box.width, height: box.height, pointerEvents: "none" }} />
                    </TooltipPrimitive.Trigger>,
                    document.body,
                )}
                <TooltipBubble {...bubble} onPointerEnter={() => clearTimeout(timer.current)} onPointerLeave={() => set(false)}>{content}</TooltipBubble>
            </TooltipPrimitive.Root>
        </TooltipPrimitive.Provider>
    );
}

/** A tooltip around one element, whatever it is: its own handlers still run. */
export function HoverTip({ children, ...options }: HoverTipOptions & { children: ReactElement }) {
    const { on, tip } = useHoverTip(options);
    const own = children.props as Partial<Record<keyof typeof on, (event: never) => void>>;
    const merged = Object.fromEntries(Object.entries(on).map(([name, handle]) => [name, handle && ((event: never) => { own[name as keyof typeof on]?.(event); (handle as (e: never) => void)(event); })]).filter(([, handle]) => handle));
    return (
        <>
            {tip}
            {cloneElement(children, merged)}
        </>
    );
}
