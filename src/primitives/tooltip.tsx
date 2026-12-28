"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { Slot } from "@radix-ui/react-slot";
import { TooltipBubble } from "./tooltip-bubble";
import { chain, ElementProxy, plainChild, useKeptRef, useSlotted } from "../lib/lazy-overlay";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";

const Provided = React.createContext(false);

// A tooltip nobody has touched is its trigger's element and nothing else, where the `Tooltip`'s own children are a
// `TooltipTrigger` and a `TooltipContent`. Anything else (content that waits for `onOpenChange`,
// inside a component of the host's, Radix's own parts) gets the Radix root at once, as it always did. The Radix root, its popper and the trigger's
// own machinery are built beside the element, by the content, the first time the pointer moves over it, it takes the
// focus or the host opens it. The element is never drawn anew: Radix's trigger lands on a stand-in that hands its
// handlers and attributes to the element, and what arrived before it was there is told to it.

type RootProps = React.ComponentProps<typeof TooltipPrimitive.Root>;
type Handlers = Partial<Record<"onPointerMove" | "onPointerLeave" | "onPointerDown" | "onFocus" | "onBlur" | "onClick", (event: unknown) => void>>;
/** What reached the trigger before Radix was there to hear it. */
interface Early { move: string | null; focus: boolean; down: boolean }
interface Lazy {
    root: Omit<RootProps, "children">;
    /** The Radix parts are wanted. */
    wanted: boolean;
    wake: () => void;
    element: React.RefObject<HTMLElement | null>;
    handlers: React.RefObject<Handlers | null>;
    early: React.RefObject<Early>;
    state: string;
    describedBy: string | undefined;
    tell: (state: string, describedBy: string | undefined) => void;
}
const LazyContext = React.createContext<Lazy | null>(null);

/** Wraps tooltips to share open/close timing; place once near the app root. */
export function TooltipProvider(props: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
    return <Provided.Provider value={true}><TooltipPrimitive.Provider {...props} /></Provided.Provider>;
}

/**
 * Whether these children are the plain shape and nothing else: a `TooltipTrigger` and a `TooltipContent`, both ours.
 * Anything beside them might need the Radix root before anybody has come near.
 */
function plainShape(children: React.ReactNode): boolean {
    const seen = new Set<unknown>();
    const only = (node: React.ReactNode): boolean => {
        if (node === null || node === undefined || typeof node === "boolean") return true;
        if (Array.isArray(node)) return node.every(only);
        if (!React.isValidElement<{ children?: React.ReactNode }>(node)) return false;
        if (node.type === React.Fragment) return only(node.props.children);
        seen.add(node.type);
        return node.type === TooltipTrigger || node.type === TooltipContent;
    };
    return only(children) && seen.size === 2;
}

/** Pairs a trigger with its content. Without a `TooltipProvider` above it brings its own, where Radix would throw. */
export function Tooltip(props: RootProps) {
    // decided once: a trigger that changed hands later would be drawn anew
    const [resting] = React.useState(() => plainShape(props.children));
    const provided = React.useContext(Provided);
    if (resting) return <RestingTooltip {...props} />;
    const root = <TooltipPrimitive.Root {...props} />;
    return provided ? root : <TooltipPrimitive.Provider delayDuration={300}>{root}</TooltipPrimitive.Provider>;
}

function RestingTooltip({ children, ...root }: RootProps) {
    // Radix's root has an id of its own, and an ancestor with one changes every id below it. So has this.
    React.useId();
    const [woken, setWoken] = React.useState(false);
    const openAtFirst = !!(root.open ?? root.defaultOpen);
    const [attrs, setAttrs] = React.useState<{ state: string; describedBy?: string }>(() => ({ state: openAtFirst ? "instant-open" : "closed" }));
    const element = React.useRef<HTMLElement>(null);
    const handlers = React.useRef<Handlers>(null);
    const early = React.useRef<Early>({ move: null, focus: false, down: false });
    // once built it stays: an open state the host does not hold lives in it
    const wanted = woken || openAtFirst;
    if (wanted && !woken) setWoken(true);
    const wake = React.useCallback(() => setWoken(true), []);
    const tell = React.useCallback((state: string, describedBy: string | undefined) => setAttrs((now) => (now.state === state && now.describedBy === describedBy ? now : { state, describedBy })), []);
    return (
        <LazyContext.Provider value={{ root, wanted, wake, element, handlers, early, state: attrs.state, describedBy: attrs.describedBy, tell }}>
            {children}
        </LazyContext.Provider>
    );
}

/** Element that shows the tooltip on hover/focus. */
export const TooltipTrigger = React.forwardRef<
    React.ComponentRef<typeof TooltipPrimitive.Trigger>,
    React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Trigger>
>((props, ref) => {
    const lazy = React.useContext(LazyContext);
    // under a Radix root of the host's own
    if (!lazy) return <TooltipPrimitive.Trigger ref={ref} {...props} />;
    return <Resting lazy={lazy} forwarded={ref} {...props} />;
});
TooltipTrigger.displayName = "TooltipTrigger";

function Resting({ lazy, forwarded, asChild, ...props }: React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Trigger> & { lazy: Lazy; forwarded: React.Ref<HTMLButtonElement> }) {
    const { element, handlers, early, wake } = lazy;
    const kept = useKeptRef(element as React.RefObject<HTMLButtonElement | null>, forwarded);
    /** To Radix when it is there, else noted. */
    const hear = (name: keyof Handlers, note: (event: React.SyntheticEvent) => void) => (event: React.SyntheticEvent) => {
        const theirs = handlers.current?.[name];
        if (theirs) theirs(event);
        else note(event);
    };
    const own = {
        "aria-describedby": lazy.describedBy,
        "data-state": lazy.state,
        ...props,
        onPointerMove: chain(props.onPointerMove, hear("onPointerMove", (event) => {
            const { pointerType } = event as React.PointerEvent;
            if (pointerType === "touch") return;
            early.current.move = pointerType;
            wake();
        })),
        onPointerLeave: chain(props.onPointerLeave, hear("onPointerLeave", () => { early.current.move = null; })),
        onPointerDown: chain(props.onPointerDown, hear("onPointerDown", () => {
            early.current.down = true;
            early.current.move = null;
            document.addEventListener("pointerup", () => { early.current.down = false; }, { once: true });
        })),
        onFocus: chain(props.onFocus, hear("onFocus", () => {
            // the focus a press leaves shows nothing
            if (early.current.down) return;
            early.current.focus = true;
            wake();
        })),
        onBlur: chain(props.onBlur, hear("onBlur", () => { early.current.focus = false; })),
        onClick: chain(props.onClick, hear("onClick", () => { early.current.focus = false; early.current.move = null; })),
    };
    const slotted = useSlotted(asChild ? plainChild(props.children) : null, own, kept as React.RefCallback<HTMLElement>);
    if (slotted) return slotted;
    const Comp = asChild ? Slot : "button";
    return <Comp {...(own as React.ButtonHTMLAttributes<HTMLButtonElement>)} ref={kept} />;
}

/** Where Radix's trigger lands: it takes the handlers and attributes meant for the element drawn elsewhere. */
function StandIn({ lazy, ref, ...radix }: Handlers & { lazy: Lazy; ref?: React.Ref<HTMLElement>; "data-state"?: string; "aria-describedby"?: string }) {
    const state = radix["data-state"] ?? "closed";
    const describedBy = radix["aria-describedby"];
    useIsomorphicLayoutEffect(() => {
        lazy.handlers.current = radix;
        lazy.tell(state, describedBy);
    });
    React.useEffect(() => {
        const had = lazy.early.current;
        const { focus, move } = had;
        lazy.early.current = { move: null, focus: false, down: lazy.early.current.down };
        const event = (pointerType?: string) => ({ pointerType, defaultPrevented: false, preventDefault() {} });
        if (focus) lazy.handlers.current?.onFocus?.(event());
        else if (move !== null) {
            // Radix hears one move per visit: a leave first, or the second run below would be for nothing
            lazy.handlers.current?.onPointerLeave?.(event(move));
            lazy.handlers.current?.onPointerMove?.(event(move));
        }
        return () => {
            lazy.handlers.current = null;
            // StrictMode runs this twice, and Radix drops its timer in between: tell it again
            lazy.early.current = { ...had, down: lazy.early.current.down };
        };
    }, []);
    return <ElementProxy element={lazy.element} ref={ref} />;
}

/** The floating tooltip bubble. */
export const TooltipContent = React.forwardRef<
    React.ComponentRef<typeof TooltipPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>((props, ref) => {
    const lazy = React.useContext(LazyContext);
    const provided = React.useContext(Provided);
    if (!lazy) return <TooltipBubble ref={ref} {...props} />;
    if (!lazy.wanted) return null;
    const built = (
        <TooltipPrimitive.Root {...lazy.root}>
            <TooltipPrimitive.Trigger asChild>
                <StandIn lazy={lazy} />
            </TooltipPrimitive.Trigger>
            {/* inside, a Radix root of the host's own must not be taken for this one */}
            <LazyContext.Provider value={null}>
                <TooltipBubble ref={ref} {...props} />
            </LazyContext.Provider>
        </TooltipPrimitive.Root>
    );
    return provided ? built : <TooltipPrimitive.Provider delayDuration={300}>{built}</TooltipPrimitive.Provider>;
});
TooltipContent.displayName = TooltipPrimitive.Content.displayName;
