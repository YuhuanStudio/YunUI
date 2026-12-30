"use client";

// Overlays that cost their trigger until they are wanted. A Radix menu or popover root draws a dozen components and
// listens on the document although it is shut; in a list that is once per row. Here the root of the library holds only
// the open state, the trigger is a plain button, and the Radix parts are built beside it, never around it, so the
// button is never remounted. Radix is handed the real button through `ElementProxy`: it positions on it, returns the
// focus to it and treats a press on it as its own trigger. Not exported from the package.

import * as React from "react";
import { useIsomorphicLayoutEffect } from "./motion-env";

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

type Props = Record<string, unknown>;

/**
 * The child an `asChild` part can draw itself, without the two components of a Radix `Slot`: one ordinary element.
 * Null for anything `Slot` has its own answer to (a `Slottable`, a lazy element from the server, a fragment).
 */
export function plainChild(children: React.ReactNode): React.ReactElement<Props> | null {
    if (!React.isValidElement<Props>(children) || children.type === React.Fragment) return null;
    return typeof children.type === "function" && "__radixId" in children.type ? null : children;
}

/** `props` laid on `child` as Radix's `Slot` lays them: both handlers (the child's first), styles and classes joined. */
export function useSlotted(child: React.ReactElement<Props> | null, props: Props, ref: React.RefCallback<HTMLElement>) {
    const own = child?.props.ref as React.Ref<HTMLElement> | undefined;
    const both = React.useCallback(
        (node: HTMLElement | null) => {
            const left = [ref, own].map((each) => {
                if (typeof each === "function") {
                    const cleanup = each(node);
                    return typeof cleanup === "function" ? cleanup : () => each(null);
                }
                if (!each) return undefined;
                each.current = node;
                return () => { each.current = null; };
            });
            return () => left.forEach((leave) => leave?.());
        },
        [ref, own],
    );
    if (!child) return null;
    const merged: Props = { ...props, ...child.props };
    // `props.children` is the child itself: an element with none of its own must not be handed itself
    if (!("children" in child.props)) delete merged.children;
    for (const name in child.props) {
        const theirs = props[name];
        const mine = child.props[name];
        if (/^on[A-Z]/.test(name)) {
            if (theirs && mine) {
                merged[name] = (...args: unknown[]) => {
                    const result = (mine as (...a: unknown[]) => unknown)(...args);
                    (theirs as (...a: unknown[]) => unknown)(...args);
                    return result;
                };
            } else if (theirs) merged[name] = theirs;
        } else if (name === "style") merged[name] = { ...(theirs as object), ...(mine as object) };
        else if (name === "className") merged[name] = [theirs, mine].filter(Boolean).join(" ");
    }
    merged.ref = own ? both : ref;
    return React.cloneElement(child, merged);
}

/** The host's handler first; ours unless it prevented the default. */
export function chain<E extends { defaultPrevented: boolean }>(theirs: ((event: E) => void) | undefined, ours: (event: E) => void) {
    return (event: E) => {
        theirs?.(event);
        if (!event.defaultPrevented) ours(event);
    };
}
