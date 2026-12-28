"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type CSSProperties,
    type PointerEvent as ReactPointerEvent,
    type ReactNode,
    type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { ChevronRight } from "lucide-react";
import { cn } from "../lib/cn";
import { useBodyScrollLock, useFocusTrap } from "../lib/hooks";
import { prefersReducedMotion, useIsomorphicLayoutEffect } from "../lib/motion-env";
import { ScrollFade } from "../primitives/scroll-fade";

// =====================================================
// STATUS ISLAND
// A floating card that opens in place from the status pill(s) it summarises, after the
// panel of YunAudio's menu-bar app and the iOS Dynamic Island's expanded layout: a clear
// header, then sections and chevron rows divided by hairlines (the card is the only box). It is NOT a sheet: it never covers the page, never
// dims it, and is only as tall as its content (capped at 70vh, scrolling inside).
//
// The component owns placement (anchored above the trigger, flipped to a card with 12 px
// side margins on phones), the way in and out (a scale from the trigger, or with `motion="morph"` a growth out
// of the pressed capsule's own shape), Esc and
// outside-press close, a focus trap that hands focus back to the trigger, and swipe-down
// to dismiss on phones. The host owns the content and the open state.
// =====================================================

const PHONE_MAX = 639;
const GAP = 8;
const MARGIN = 12;
const DISMISS_PX = 64;

type Placement = {
    phone: boolean;
    left: number;
    width: number | null;
    /** Which side of the trigger the card is on, and its distance from that edge of the window. */
    side: "top" | "bottom";
    edge: number;
    maxHeight: number;
    originX: number;
    anchor: HTMLElement;
    /** On a phone: what the scrim lets presses through to, the triggers the card moves between. */
    hole?: string;
};

/** The whole window but one rectangle. */
function around(el: Element): string {
    const { left, top, right, bottom } = el.getBoundingClientRect();
    return `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${left}px ${top}px, ${left}px ${bottom}px, ${right}px ${bottom}px, ${right}px ${top}px, ${left}px ${top}px)`;
}

function measure(anchor: HTMLElement | null, width: number, flip: boolean, group?: HTMLElement | null): Placement | null {
    if (!anchor || typeof window === "undefined") return null;
    const rect = anchor.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const phone = vw <= PHONE_MAX;
    const cardWidth = phone ? vw - MARGIN * 2 : Math.min(width, vw - MARGIN * 2);
    const left = phone ? MARGIN : Math.min(Math.max(MARGIN, rect.left), vw - cardWidth - MARGIN);
    const side = flip && vh - rect.bottom > rect.top ? "bottom" : "top";
    const edge = Math.max(MARGIN, (side === "top" ? vh - rect.top : rect.bottom) + GAP);
    // 70vh, but never taller than the room beside the trigger.
    const maxHeight = Math.max(160, Math.min(vh * 0.7, vh - edge - MARGIN));
    const originX = Math.min(Math.max(rect.left + rect.width / 2 - left, 0), cardWidth);
    return { phone, left, width: phone ? null : cardWidth, side, edge, maxHeight, originX, anchor, hole: phone && group ? around(group) : undefined };
}

function samePlace(a: Placement | null, b: Placement | null) {
    if (!a || !b) return a === b;
    // not the element itself: React keeps circular things on it
    return a.anchor === b.anchor && JSON.stringify({ ...a, anchor: 0 }) === JSON.stringify({ ...b, anchor: 0 });
}

const ms = (value: string) => (parseFloat(value) || 0) * (value.trim().endsWith("ms") ? 1 : 1000);

/** The longest delay and transition an element declares, in ms, where its animations cannot be asked. */
function transitionMs(el: HTMLElement | null): number {
    if (!el) return 0;
    const style = getComputedStyle(el);
    const delays = style.transitionDelay.split(",");
    return Math.max(0, ...style.transitionDuration.split(",").map((value, i) => ms(value) + ms(delays[i % delays.length] ?? "")));
}

/** Calls `done` once what is moving on these elements has ended, delays and all. Returns the way to call it off. */
function whenStill(elements: (HTMLElement | null)[], card: HTMLElement | null, done: () => void) {
    let live = true;
    const finish = () => {
        if (!live) return;
        live = false;
        done();
    };
    const moving = elements
        .flatMap((el) => el?.getAnimations?.() ?? [])
        // one that loops never finishes
        .filter((each) => Number.isFinite(Number(each.effect?.getComputedTiming().endTime)));
    let wait = card?.getAnimations ? 0 : transitionMs(card);
    if (moving.length) {
        void Promise.allSettled(moving.map((each) => each.finished)).then(finish);
        // in a tab out of sight nothing advances: do not stay for ever
        wait = 100 + Math.max(...moving.map((each) => Number(each.effect!.getComputedTiming().endTime) - Number(each.currentTime ?? 0)));
    }
    const timer = window.setTimeout(finish, wait);
    return () => {
        live = false;
        window.clearTimeout(timer);
    };
}

type Shape = { rect: DOMRect; radius: number };

function shapeOf(el: Element): Shape {
    const rect = el.getBoundingClientRect();
    return { rect, radius: Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, rect.height / 2) };
}

/**
 * From one rounded rectangle to another: the frame (surface, border, shadow) takes the geometry, and the content,
 * which is never scaled, is clipped to the same shape. `ride` is how far the content starts from its place, for a
 * card carried to another trigger; otherwise it stays where it is and is uncovered.
 */
function morphShape(box: DOMRect, frame: HTMLElement, card: HTMLElement, from: Shape, to: Shape, fade: { frame: number; card: number }, open: boolean, ride = { x: 0, y: 0 }) {
    const surface = ({ rect, radius }: Shape) => ({
        top: `${rect.top - box.top}px`,
        left: `${rect.left - box.left}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        borderRadius: `${radius}px`,
    });
    const clip = ({ rect, radius }: Shape, x = 0, y = 0) =>
        `inset(${rect.top - box.top - y}px ${box.right + x - rect.right}px ${box.bottom + y - rect.bottom}px ${rect.left - box.left - x}px round ${radius}px)`;
    const token = getComputedStyle(card);
    const timing: KeyframeAnimationOptions = {
        duration: open ? ms(token.getPropertyValue("--dur-slow")) || 280 : ms(token.getPropertyValue("--dur-base")) || 200,
        easing: token.getPropertyValue("--ease-standard").trim() || "cubic-bezier(0.2, 0, 0, 1)",
        fill: open ? "backwards" : "forwards",
    };
    const running = [...frame.getAnimations(), ...card.getAnimations()];
    // offsets are of the eased way, which is mostly done early: a fade out waits for its end
    frame.animate(
        [{ ...surface(from), opacity: fade.frame }, { opacity: 1, offset: open ? 0.25 : 0.85 }, { ...surface(to), opacity: open ? 1 : 0 }],
        timing,
    );
    card.animate(
        [
            { clipPath: clip(from, ride.x, ride.y), translate: `${ride.x}px ${ride.y}px`, opacity: fade.card },
            { opacity: open ? 1 : 0, offset: open ? 0.7 : 0.9 },
            { clipPath: clip(to), translate: "0px 0px", opacity: open ? 1 : 0 },
        ],
        timing,
    );
    running.forEach((each) => each.cancel());
}

export interface StatusIslandProps {
    open: boolean;
    /** Esc, an outside press, a swipe down, or a nav row asked to close. */
    onClose: () => void;
    /** The trigger the card grows from. Focus returns to it on close; a press on it is not "outside". */
    anchorRef: RefObject<HTMLElement | null>;
    /** Accessible name of the card. */
    label: string;
    /** Card width on wider screens, in px. Default 360. */
    width?: number;
    /**
     * How the card comes and goes. `morph` grows it out of the trigger's own rounded rectangle, upwards or downwards
     * by where there is room, and carries it over when `anchorRef` moves to another trigger while open. With less
     * motion asked for, it only fades.
     * @defaultValue "scale"
     */
    motion?: "scale" | "morph";
    /** Holds the triggers the card moves between: a press inside it is not "outside". */
    anchorGroupRef?: RefObject<HTMLElement | null>;
    children?: ReactNode;
    className?: string;
}

export function StatusIsland({ open, onClose, anchorRef, label, width = 360, motion = "scale", anchorGroupRef, children, className }: StatusIslandProps) {
    const [mounted, setMounted] = useState(false);
    const [present, setPresent] = useState(open);
    const [shown, setShown] = useState(false);
    const [place, setPlace] = useState<Placement | null>(null);
    const [drag, setDrag] = useState(0);
    const panelRef = useRef<HTMLDivElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef<{ id: number; y: number } | null>(null);
    const wasOpen = useRef(false);
    const frameRef = useRef<HTMLDivElement>(null);
    const morph = motion === "morph";
    // the morph is drawn by script: with less motion, or nothing to draw it with, the card only fades
    const drawn = morph && typeof Element !== "undefined" && "animate" in Element.prototype && !prefersReducedMotion();
    /** What the last movement was drawn for, and the shape it has to leave from when the trigger changes. */
    const last = useRef<{ open: boolean; anchor: HTMLElement } | null>(null);
    const moveFrom = useRef<Shape | null>(null);
    const replace = useRef<() => void>(() => {});

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    // Placement is measured before paint so the card never flashes in the wrong spot.
    useLayoutEffect(() => {
        if (!open) return;
        // Scrolls anywhere arrive here: measure once per frame, and keep the old place when nothing moved.
        const update = () => {
            // about to move to another trigger: keep where the card is now
            if (last.current && last.current.anchor !== anchorRef.current && frameRef.current) moveFrom.current = shapeOf(frameRef.current);
            setPlace((before) => {
                const next = measure(anchorRef.current, width, morph, anchorGroupRef?.current);
                return samePlace(before, next) ? before : next;
            });
        };
        replace.current = update;
        let frame = 0;
        const later = () => {
            if (!frame) frame = requestAnimationFrame(() => { frame = 0; update(); });
        };
        update();
        window.addEventListener("resize", later);
        window.addEventListener("scroll", later, true);
        return () => {
            if (frame) cancelAnimationFrame(frame);
            window.removeEventListener("resize", later);
            window.removeEventListener("scroll", later, true);
        };
    }, [open, anchorRef, width, morph, anchorGroupRef]);

    // one ref whose element the host swaps says nothing by itself
    useIsomorphicLayoutEffect(() => {
        if (morph && open && place && anchorRef.current && anchorRef.current !== place.anchor) replace.current();
    });

    useIsomorphicLayoutEffect(() => {
        const panel = panelRef.current;
        const frame = frameRef.current;
        const card = cardRef.current;
        if (!panel || !frame || !card || !place) {
            last.current = null;
            return;
        }
        const was = last.current;
        // a scroll or a resize carries the card along without a movement of its own
        if (was && was.open === open && was.anchor === place.anchor) return;
        last.current = { open, anchor: place.anchor };
        const moved = !!was && was.anchor !== place.anchor;
        if (moved && open && !panel.contains(document.activeElement)) panel.focus({ preventScroll: true });
        if (!drawn) return;
        // turned back halfway, it leaves from where it is
        const running = frame.getAnimations().length > 0;
        const held = moveFrom.current ?? (running ? shapeOf(frame) : null);
        moveFrom.current = null;
        const fade = {
            frame: running ? Number(getComputedStyle(frame).opacity) : held || !open ? 1 : 0,
            // what the next trigger shows is new: it comes up from faint, not from a blank card
            card: moved ? 0.35 : running ? Number(getComputedStyle(card).opacity) : open ? 0 : 1,
        };
        const whole = { rect: panel.getBoundingClientRect(), radius: shapeOf(card).radius };
        const capsule = () => shapeOf(place.anchor);
        // carried to another trigger, the content goes with the edge that is next to the triggers
        const edge = place.side === "top" ? "bottom" : "top";
        const ride = moved && open && held ? { x: held.rect.left - whole.rect.left, y: held.rect[edge] - whole.rect[edge] } : undefined;
        morphShape(whole.rect, frame, card, held ?? (open ? capsule() : whole), open ? whole : capsule(), fade, open, ride);
    }, [open, place, present, mounted, drawn]);

    useEffect(() => {
        if (open) {
            setPresent(true);
            setDrag(0);
            const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
            return () => cancelAnimationFrame(id);
        }
        setShown(false);
        // a morph leaves from where a swipe has left it
        if (!drawn) setDrag(0);
        // Stay until the exit has played out, whatever it is made of; opening again calls this off.
        return whenStill([panelRef.current, frameRef.current, cardRef.current], cardRef.current, () => setPresent(false));
        // eslint-disable-next-line react-hooks/exhaustive-deps -- only opening and closing start this
    }, [open]);

    // Safari does not focus a button on click, so the trap's own restore can miss: do it explicitly.
    useEffect(() => {
        if (wasOpen.current && !open) anchorRef.current?.focus?.();
        wasOpen.current = open;
    }, [open, anchorRef]);

    // Bubble phase, so a menu or popover opened inside the card has already taken its own Escape.
    useEffect(() => {
        if (!open) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key !== "Escape" || event.defaultPrevented) return;
            event.preventDefault();
            event.stopPropagation();
            onClose();
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [open, onClose]);
    // On a phone the card floats over a page that must not move: lock the body (iOS-safe) and stop every
    // touch that does not belong to the card's own scroll from reaching the page (pull-to-refresh, bounce).
    useBodyScrollLock(open && !!place?.phone, { pin: true });
    useEffect(() => {
        if (!open || !place?.phone) return;
        const onMove = (event: TouchEvent) => {
            if (!event.cancelable) return;
            const target = (event.composedPath()[0] ?? event.target) as Node | null;
            const inScroller = !!target && !!panelRef.current?.querySelector("[data-yunui=scroll-fade]")?.contains(target);
            // A drag of the grip or header, or any touch outside the card's scroll area, never scrolls the page.
            if (dragRef.current || !inScroller) event.preventDefault();
        };
        document.addEventListener("touchmove", onMove, { passive: false, capture: true });
        return () => document.removeEventListener("touchmove", onMove, true);
    }, [open, place?.phone]);
    useFocusTrap(panelRef, open && mounted && present && place !== null);

    useEffect(() => {
        if (!open) return;
        const onDown = (event: PointerEvent) => {
            const target = (event.composedPath()[0] ?? event.target) as Node | null;
            if (!target) return;
            if (panelRef.current?.contains(target)) return;
            if (anchorRef.current?.contains(target) || anchorGroupRef?.current?.contains(target)) return;
            onClose();
        };
        document.addEventListener("pointerdown", onDown, true);
        return () => document.removeEventListener("pointerdown", onDown, true);
    }, [open, onClose, anchorRef, anchorGroupRef]);

    const down = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
        if (!(event.target as HTMLElement).closest("[data-island-drag]")) return;
        dragRef.current = { id: event.pointerId, y: event.clientY };
        event.currentTarget.setPointerCapture?.(event.pointerId);
    }, []);
    const move = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
        const d = dragRef.current;
        if (!d || d.id !== event.pointerId) return;
        setDrag(Math.max(0, event.clientY - d.y));
    }, []);
    const up = useCallback(
        (event: ReactPointerEvent<HTMLDivElement>) => {
            const d = dragRef.current;
            if (!d || d.id !== event.pointerId) return;
            dragRef.current = null;
            const dy = event.clientY - d.y;
            if (dy > DISMISS_PX) onClose();
            else setDrag(0);
        },
        [onClose],
    );

    if (!mounted || !present || !place) return null;
    const style: CSSProperties = {
        left: place.left,
        [place.side === "top" ? "bottom" : "top"]: place.edge,
        width: place.width ?? undefined,
        right: place.phone ? MARGIN : undefined,
        maxHeight: place.maxHeight,
        transformOrigin: `${place.originX}px ${place.side === "top" ? "100%" : "0"}`,
        zIndex: 60,
    };
    const visible = shown && open;
    const inner: CSSProperties =
        drag > 0
            ? { transform: `translateY(${drag}px)`, transition: "none", opacity: Math.max(0.4, 1 - drag / 240) }
            : {};

    return createPortal(
        <>
        {place.phone && place.hole && <div aria-hidden data-yunui="status-island-guard" className="fixed inset-0 touch-none" style={{ zIndex: 59, clipPath: place.hole }} />}
        {place.phone && (
            <div
                aria-hidden
                data-yunui="status-island-scrim"
                className={cn(
                    place.hole && "pointer-events-none",
                    "fixed inset-0 touch-none bg-black/25 transition-opacity duration-(--dur-fast) ease-out motion-reduce:transition-none",
                    visible ? "opacity-100" : "opacity-0"
                )}
                style={{ zIndex: 59, opacity: visible ? Math.max(0.2, 1 - drag / 240) : 0 }}
            />
        )}
        <div
            ref={panelRef}
            role="dialog"
            aria-modal="false"
            aria-label={label}
            tabIndex={-1}
            data-yunui="status-island"
            data-state={visible ? "open" : "closed"}
            data-placement={place.phone ? "phone" : "desktop"}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            className={cn(
                "fixed touch-pan-y overscroll-contain outline-none",
                morph && !drawn && "transition-opacity duration-(--dur-fast) ease-out",
                morph && !drawn && (visible ? "opacity-100" : "opacity-0"),
            )}
            // in a morph the surface and the content are two layers, so a swipe moves what holds both
            style={morph ? { ...style, ...inner } : style}
        >
            {morph && <div ref={frameRef} aria-hidden data-yunui="status-island-frame" className="pointer-events-none absolute inset-0 rounded-2xl border border-border bg-popover shadow-raised" />}
            <div
                ref={cardRef}
                className={cn(
                    "flex flex-col overflow-hidden rounded-2xl border text-foreground",
                    morph
                        ? "relative border-transparent"
                        : "border-border bg-popover shadow-raised transition-[opacity,scale,transform] duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none",
                    !morph && (visible ? "scale-100 opacity-100" : "scale-95 opacity-0"),
                    className,
                )}
                style={{ ...(morph ? null : inner), maxHeight: place.maxHeight }}
            >
                {place.phone && (
                    <div data-island-drag className="flex shrink-0 touch-none justify-center pb-0.5 pt-2" aria-hidden>
                        <span className="h-1 w-9 rounded-full bg-border" />
                    </div>
                )}
                <ScrollFade className="flex min-h-0 flex-1 flex-col gap-1 overscroll-contain p-2">{children}</ScrollFade>
            </div>
        </div>
        </>,
        document.body,
    );
}

export interface StatusIslandHeaderProps {
    /** Leading status dot (already toned by the host). */
    indicator?: ReactNode;
    title: ReactNode;
    /** Plain-text tag beside the title ("VLM"). */
    tag?: ReactNode;
    /** Second line: version · uptime. */
    subtitle?: ReactNode;
    /** One action at the right edge. */
    action?: ReactNode;
    className?: string;
}

/** The island's top row: state dot, name, tag, one line of detail and at most one action. */
export function StatusIslandHeader({ indicator, title, tag, subtitle, action, className }: StatusIslandHeaderProps) {
    return (
        <div data-island-drag className={cn("flex touch-none items-center gap-3 px-2 py-1", className)}>
            {indicator != null && <span className="inline-flex shrink-0 items-center">{indicator}</span>}
            <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-baseline gap-2">
                    <span className="truncate text-sm font-semibold text-foreground">{title}</span>
                    {tag != null && <span className="shrink-0 text-2xs text-muted-foreground">{tag}</span>}
                </div>
                {subtitle != null && <div className="truncate text-2xs tabular-nums text-muted-foreground">{subtitle}</div>}
            </div>
            {action != null && <div className="shrink-0">{action}</div>}
        </div>
    );
}

export interface StatusIslandCardProps {
    /** Small section title above the content. */
    title?: ReactNode;
    /** Right-aligned note on the title line (source and age). */
    note?: ReactNode;
    children?: ReactNode;
    className?: string;
    "data-testid"?: string;
}

/** A section of the island, told apart by its title and the space above it: the unit of its layout. */
export function StatusIslandCard({ title, note, children, className, ...rest }: StatusIslandCardProps) {
    return (
        <section className={cn("shrink-0 px-2 pb-1 pt-3 first:pt-2", className)} data-island-card="" {...rest}>
            {(title != null || note != null) && (
                <header className="mb-1 flex items-baseline justify-between gap-3">
                    <h3 className="m-0 text-2xs font-medium text-muted-foreground">{title}</h3>
                    {note != null && <span className="truncate text-2xs tabular-nums text-muted-foreground">{note}</span>}
                </header>
            )}
            {children}
        </section>
    );
}

export interface StatusIslandMetricProps {
    label: ReactNode;
    /** The reading; pass an em dash (with `title`) when unknown. */
    value: ReactNode;
    /** Unit right after the number, smaller and muted, on the same baseline. */
    unit?: ReactNode;
    /** Tooltip, e.g. the reason a reading is unknown. */
    title?: string;
    className?: string;
}

/** One label/value line inside a card, tabular digits so a changing reading never moves its neighbours. */
export function StatusIslandMetric({ label, value, unit, title, className }: StatusIslandMetricProps) {
    return (
        <div className={cn("flex items-baseline justify-between gap-3 py-0.5 text-ui", className)} title={title}>
            <span className="text-muted-foreground">{label}</span>
            <span className="tabular-nums text-foreground">
                {value}
                {unit != null && (
                    <span data-slot="unit" className="text-xs text-muted-foreground">
                        {unit}
                    </span>
                )}
            </span>
        </div>
    );
}

const GroupContext = createContext(false);

/** Several nav rows as one section. */
export function StatusIslandNavGroup({ children, className }: { children?: ReactNode; className?: string }) {
    return (
        <GroupContext.Provider value={true}>
            <div
                data-island-group=""
                className={cn("shrink-0 pt-2 first:pt-0", className)}
            >
                {children}
            </div>
        </GroupContext.Provider>
    );
}

export interface StatusIslandNavRowProps {
    label: ReactNode;
    /** Muted detail beside the label ("2 running"). */
    detail?: ReactNode;
    href?: string;
    onClick?: () => void;
    className?: string;
}

/** A row with a chevron (YunAudio's "Devices >" row). A link when `href` is set. */
export function StatusIslandNavRow({ label, detail, href, onClick, className }: StatusIslandNavRowProps) {
    const grouped = useContext(GroupContext);
    const body = (
        <>
            <span className="min-w-0 truncate text-ui font-medium text-foreground">{label}</span>
            {detail != null && <span className="min-w-0 flex-1 truncate text-2xs tabular-nums text-muted-foreground">{detail}</span>}
            <ChevronRight aria-hidden size={14} className="ml-auto shrink-0 text-muted-foreground" />
        </>
    );
    const cls = cn(
        "flex min-h-8 w-full items-center gap-2 rounded-xl px-2 py-1 text-left no-underline transition-colors duration-(--dur-fast) ease-out hover:bg-hover active:bg-selected focus-ring-inset",
        className,
    );
    const row =
        href != null ? (
            <a href={href} className={cls} onClick={onClick}>
                {body}
            </a>
        ) : (
            <button type="button" className={cls} onClick={onClick}>
                {body}
            </button>
        );
    // A row on its own is its own section and stands off what is above it; in a group the group does.
    return grouped ? row : <div className="shrink-0 pt-2 first:pt-0">{row}</div>;
}
