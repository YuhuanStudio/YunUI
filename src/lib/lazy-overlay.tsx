"use client";

// Overlays that cost their trigger until they are wanted. A Radix menu or popover root draws a dozen components and
// listens on the document although it is shut; in a list that is once per row. Here the root of the library holds only
// the open state, the trigger is a plain button, and the Radix parts are built beside it, never around it, so the
// button is never remounted. Radix is handed the real button through `ElementProxy`: it positions on it, returns the
// focus to it and treats a press on it as its own trigger. Not exported from the package.

import * as React from "react";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/** Controlled or not, as Radix holds it: one call to the host per change. */
export function useOpenState(prop: boolean | undefined, fallback: boolean | undefined, onChange: ((open: boolean) => void) | undefined) {
    const [own, setOwn] = React.useState(fallback ?? false);
    const open = prop ?? own;
    const latest = React.useRef({ open, prop, onChange });
    latest.current = { open, prop, onChange };
    const setOpen = React.useCallback((next: boolean) => {
        const now = latest.current;
        if (next === now.open) return;
        if (now.prop === undefined) {
            now.open = next;
            setOwn(next);
        }
        now.onChange?.(next);
    }, []);
    const toggle = React.useCallback(() => setOpen(!latest.current.open), [setOpen]);
    return [open, setOpen, toggle] as const;
}

/** True from the first time `wanted` is: what has been built stays, so it can leave the way it came, until `release`. */
export function useLatch(wanted: boolean, release = false) {
    const [latched, setLatched] = React.useState(wanted);
    if (wanted && !latched) setLatched(true);
    else if (release && !wanted && latched) setLatched(false);
    return wanted || (latched && !release);
}

/**
 * Stands where Radix expects its trigger (or anchor) and gives it an element that is drawn elsewhere. Renders nothing.
 */
export function ElementProxy({ element, ref }: { element: React.RefObject<HTMLElement | null>; ref?: React.Ref<HTMLElement> }) {
    const [, again] = React.useReducer((n: number) => n + 1, 0);
    const retried = React.useRef(false);
    useIsomorphicLayoutEffect(() => {
        const node = element.current;
        if (!node) {
            // drawn before the element in the tree: its ref is attached later in this same commit
            if (!retried.current) {
                retried.current = true;
                again();
            }
            return;
        }
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
    });
    return null;
}

/** A ref that keeps the element and still serves the host's. */
export function useKeptRef<T>(kept: React.RefObject<T | null>, forwarded: React.Ref<T> | undefined) {
    return React.useCallback(
        (node: T | null) => {
            kept.current = node;
            if (typeof forwarded !== "function") {
                if (forwarded) forwarded.current = node;
                return;
            }
            const cleanup = forwarded(node);
            return () => {
                kept.current = null;
                if (typeof cleanup === "function") cleanup();
                else forwarded(null);
            };
        },
        [kept, forwarded],
    );
}

/** The host's handler first; ours unless it prevented the default. */
export function chain<E extends React.SyntheticEvent>(theirs: ((event: E) => void) | undefined, ours: (event: E) => void) {
    return (event: E) => {
        theirs?.(event);
        if (!event.defaultPrevented) ours(event);
    };
}
