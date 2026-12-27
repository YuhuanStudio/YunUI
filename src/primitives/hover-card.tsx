"use client";

// A `Popover` that also comes by itself: the same trigger, panel and Radix layer, with the comings and goings added.
// Apart from `Popover`, so that a page with menus and no previews does not carry them.

import * as React from "react";
import { chain, useOpenState } from "../lib/lazy-overlay";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

type Card = {
    open: boolean;
    setOpen: (open: boolean) => void;
    /** Pressed or moved into: it stays until dismissed. */
    pinned: React.RefObject<boolean>;
    /** The focus is being given back by a card that closes: that is not a wish to see it again. */
    returning: React.RefObject<boolean>;
    enter: (how?: "focus") => void;
    leave: () => void;
    stay: () => void;
    contentId: string;
    trigger: React.RefObject<HTMLElement | null>;
};
const CardContext = React.createContext<Card | null>(null);
function useCard(part: string) {
    const card = React.useContext(CardContext);
    if (!card) throw new Error(`\`${part}\` must be used within \`HoverCard\``);
    return card;
}

/** When the last card was put away: the next one along opens at once. */
let closedAt = 0;

export interface HoverCardProps {
    children?: React.ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** @defaultValue 350 */
    openDelay?: number;
    /** Long enough to carry the pointer across. @defaultValue 150 */
    closeDelay?: number;
}

/**
 * A preview of a person, a model, a thing: it comes while a pointer rests on its trigger or the keyboard is on it, and
 * stays while either is inside. It takes no focus. A press (or a tap) keeps it and moves in; Escape puts it away.
 */
export function HoverCard({ children, open: given, defaultOpen, onOpenChange, openDelay = 350, closeDelay = 150 }: HoverCardProps) {
    const [open, change] = useOpenState(given, defaultOpen, onOpenChange);
    const pinned = React.useRef(false);
    const returning = React.useRef(false);
    const timer = React.useRef<number | undefined>(undefined);
    const trigger = React.useRef<HTMLElement>(null);
    const contentId = `yunui-card-${React.useId()}`;
    const latest = React.useRef({ open, openDelay, closeDelay });
    latest.current = { open, openDelay, closeDelay };
    // known at once: the focus can come back before the closing has been drawn
    const setOpen = React.useCallback((next: boolean) => {
        latest.current.open = next;
        change(next);
    }, [change]);
    React.useEffect(() => () => window.clearTimeout(timer.current), []);
    React.useEffect(() => {
        if (open) return () => void (closedAt = Date.now());
    }, [open]);

    const stay = () => window.clearTimeout(timer.current);
    const after = (ms: number, next: boolean) => {
        stay();
        if (ms <= 0) return setOpen(next);
        timer.current = window.setTimeout(() => setOpen(next), ms);
    };
    const enter = (how?: "focus") => {
        if (latest.current.open) return stay();
        // not reset on closing: the panel asks afterwards whether to give the focus back
        pinned.current = false;
        after(how === "focus" || Date.now() - closedAt < 300 ? 0 : latest.current.openDelay, true);
    };
    const leave = () => {
        stay();
        if (latest.current.open && !pinned.current) after(latest.current.closeDelay, false);
    };
    /** While a press is being answered here, what the popover would do with it is not asked. */
    const ours = React.useRef(false);
    return (
        <CardContext.Provider value={{ open, setOpen, pinned, returning, enter, leave, stay, contentId, trigger }}>
            <Popover open={open} onOpenChange={(next) => { if (!ours.current) setOpen(next); }}>
                <PressContext.Provider value={ours}>{children}</PressContext.Provider>
            </Popover>
        </CardContext.Provider>
    );
}
const PressContext = React.createContext<React.RefObject<boolean> | null>(null);

/** A trigger of plain words is marked like words: the line lies under them while their card is up. */
function isWords(children: React.ReactNode): boolean {
    if (typeof children === "string") return true;
    return React.isValidElement<{ children?: React.ReactNode }>(children) && typeof children.props.children === "string";
}

/** What the card previews: with `asChild`, a link, a name, an avatar. */
export const HoverCardTrigger = React.forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<typeof PopoverTrigger>>(
    (props, ref) => {
        const card = useCard("HoverCardTrigger");
        const ours = React.useContext(PressContext)!;
        const touched = React.useRef(false);
        const panel = (from: Element) => (from.getRootNode() as Document | ShadowRoot).getElementById(card.contentId);
        return (
            <PopoverTrigger
                data-hover-card={isWords(props.children) ? "words" : ""}
                {...props}
                ref={(node) => {
                    card.trigger.current = node;
                    if (typeof ref === "function") ref(node);
                    else if (ref) ref.current = node;
                }}
                aria-controls={card.open ? card.contentId : undefined}
                onPointerEnter={chain(props.onPointerEnter, (event: React.PointerEvent) => { if (event.pointerType !== "touch") card.enter(); })}
                onPointerLeave={chain(props.onPointerLeave, (event: React.PointerEvent) => { if (event.pointerType !== "touch") card.leave(); })}
                onPointerDown={chain(props.onPointerDown, (event: React.PointerEvent) => { touched.current = event.pointerType === "touch"; card.stay(); })}
                onFocus={chain(props.onFocus, (event: React.FocusEvent) => {
                    let seen = true;
                    try {
                        seen = event.currentTarget.matches(":focus-visible");
                    } catch {
                        // an engine without the selector: any focus will do
                    }
                    if (seen && !card.returning.current) card.enter("focus");
                })}
                onBlur={chain(props.onBlur, (event: React.FocusEvent) => {
                    const to = event.relatedTarget as Node | null;
                    if (!to || !panel(event.currentTarget)?.contains(to)) card.leave();
                })}
                onKeyDown={chain(props.onKeyDown, (event: React.KeyboardEvent) => {
                    if (event.key !== "ArrowDown" || !card.open) return;
                    event.preventDefault();
                    card.pinned.current = true;
                    const inside = panel(event.currentTarget);
                    (inside?.querySelector<HTMLElement>('a[href], button, input, [tabindex]:not([tabindex="-1"])') ?? inside)?.focus();
                })}
                onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
                    props.onClick?.(event);
                    ours.current = true;
                    queueMicrotask(() => { ours.current = false; });
                    if (event.defaultPrevented) return;
                    // a link is followed by a mouse or a key; a finger sees the card first
                    if (event.currentTarget.tagName === "A") {
                        if (!touched.current) return;
                        event.preventDefault();
                    }
                    card.stay();
                    if (card.open && card.pinned.current) return card.setOpen(false);
                    card.pinned.current = true;
                    if (card.open) panel(event.currentTarget)?.focus({ preventScroll: true });
                    card.setOpen(true);
                }}
            />
        );
    },
);
HoverCardTrigger.displayName = "HoverCardTrigger";

/** The panel: `PopoverContent`, staying while the pointer or the focus is in it. */
export const HoverCardContent = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof PopoverContent>>(
    (props, ref) => {
        const card = useCard("HoverCardContent");
        // in a shadow root it is drawn inside: the page's styles stop at the root's edge
        const root = card.open ? card.trigger.current?.getRootNode() : undefined;
        const shadow = typeof ShadowRoot !== "undefined" && root instanceof ShadowRoot ? root : undefined;
        return (
            <PopoverContent
                ref={ref}
                container={shadow}
                {...props}
                id={card.contentId}
                onPointerEnter={chain(props.onPointerEnter, card.stay)}
                onPointerLeave={chain(props.onPointerLeave, (event: React.PointerEvent) => { if (event.pointerType !== "touch") card.leave(); })}
                onPointerDownCapture={chain(props.onPointerDownCapture, () => { card.pinned.current = true; })}
                onBlur={chain(props.onBlur, (event: React.FocusEvent<HTMLDivElement>) => {
                    const to = event.relatedTarget as Node | null;
                    if (!to || event.currentTarget.contains(to) || card.trigger.current?.contains(to)) return;
                    card.pinned.current = false;
                    card.leave();
                })}
                // it came by itself, so it takes nothing: not the focus on opening, nor on leaving
                onOpenAutoFocus={chain(props.onOpenAutoFocus, (event: Event) => { if (!card.pinned.current) event.preventDefault(); })}
                onCloseAutoFocus={chain(props.onCloseAutoFocus, (event: Event) => {
                    if (!card.pinned.current) return event.preventDefault();
                    card.returning.current = true;
                    window.setTimeout(() => { card.returning.current = false; }, 0);
                })}
            />
        );
    },
);
HoverCardContent.displayName = "HoverCardContent";
