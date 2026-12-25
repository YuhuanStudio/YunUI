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
import { ScrollFade } from "../primitives/scroll-fade";

// =====================================================
// STATUS ISLAND
// A floating card that opens in place from the status pill(s) it summarises, after the
// panel of YunAudio's menu-bar app and the iOS Dynamic Island's expanded layout: a clear
// header, then sections and chevron rows divided by hairlines (the card is the only box). It is NOT a sheet: it never covers the page, never
// dims it, and is only as tall as its content (capped at 70vh, scrolling inside).
//
// The component owns placement (anchored above the trigger, flipped to a card with 12 px
// side margins on phones), the opacity/scale morph from the trigger, Esc and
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
    bottom: number;
    maxHeight: number;
    originX: number;
};

function measure(anchor: HTMLElement | null, width: number): Placement | null {
    if (!anchor || typeof window === "undefined") return null;
    const rect = anchor.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const phone = vw <= PHONE_MAX;
    const cardWidth = phone ? vw - MARGIN * 2 : Math.min(width, vw - MARGIN * 2);
    const left = phone ? MARGIN : Math.min(Math.max(MARGIN, rect.left), vw - cardWidth - MARGIN);
    const bottom = Math.max(MARGIN, vh - rect.top + GAP);
    // 70vh, but never taller than the room above the trigger.
    const maxHeight = Math.max(160, Math.min(vh * 0.7, vh - bottom - MARGIN));
    const originX = Math.min(Math.max(rect.left + rect.width / 2 - left, 0), cardWidth);
    return { phone, left, width: phone ? null : cardWidth, bottom, maxHeight, originX };
}

/** The longest transition an element declares, in ms. 0 without one. */
function transitionMs(el: HTMLElement | null): number {
    if (!el) return 0;
    const all = getComputedStyle(el).transitionDuration.split(",").map((v) => parseFloat(v) * (v.trim().endsWith("ms") ? 1 : 1000) || 0);
    return Math.max(0, ...all);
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
    children?: ReactNode;
    className?: string;
}

export function StatusIsland({ open, onClose, anchorRef, label, width = 360, children, className }: StatusIslandProps) {
    const [mounted, setMounted] = useState(false);
    const [present, setPresent] = useState(open);
    const [shown, setShown] = useState(false);
    const [place, setPlace] = useState<Placement | null>(null);
    const [drag, setDrag] = useState(0);
    const panelRef = useRef<HTMLDivElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef<{ id: number; y: number } | null>(null);
    const wasOpen = useRef(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    // Placement is measured before paint so the card never flashes in the wrong spot.
    useLayoutEffect(() => {
        if (!open) return;
        // Scrolls anywhere arrive here: measure once per frame, and keep the old place when nothing moved.
        const update = () => setPlace((before) => {
            const next = measure(anchorRef.current, width);
            return JSON.stringify(next) === JSON.stringify(before) ? before : next;
        });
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
    }, [open, anchorRef, width]);

    useEffect(() => {
        if (open) {
            setPresent(true);
            const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
            return () => cancelAnimationFrame(id);
        }
        setShown(false);
        setDrag(0);
        // Stay until the exit has played: as long as the card's own transition says (--dur-base; none under reduced motion).
        const id = window.setTimeout(() => setPresent(false), transitionMs(cardRef.current));
        return () => window.clearTimeout(id);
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
            if (anchorRef.current?.contains(target)) return;
            onClose();
        };
        document.addEventListener("pointerdown", onDown, true);
        return () => document.removeEventListener("pointerdown", onDown, true);
    }, [open, onClose, anchorRef]);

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
        bottom: place.bottom,
        width: place.width ?? undefined,
        right: place.phone ? MARGIN : undefined,
        maxHeight: place.maxHeight,
        transformOrigin: `${place.originX}px 100%`,
        zIndex: 60,
    };
    const visible = shown && open;
    const inner: CSSProperties =
        drag > 0
            ? { transform: `translateY(${drag}px)`, transition: "none", opacity: Math.max(0.4, 1 - drag / 240) }
            : {};

    return createPortal(
        <>
        {place.phone && (
            <div
                aria-hidden
                data-yunui="status-island-scrim"
                className={cn(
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
            className="fixed touch-pan-y overscroll-contain outline-none"
            style={style}
        >
            <div
                ref={cardRef}
                className={cn(
                    "flex flex-col overflow-hidden rounded-2xl border border-border bg-popover text-foreground shadow-raised transition-[opacity,scale,transform] duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none",
                    visible ? "scale-100 opacity-100" : "scale-95 opacity-0",
                    className,
                )}
                style={{ ...inner, maxHeight: place.maxHeight }}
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

/** A section of the island under a hairline: the unit of its layout. */
export function StatusIslandCard({ title, note, children, className, ...rest }: StatusIslandCardProps) {
    return (
        <section className={cn("shrink-0 border-t border-hairline px-2 pb-1 pt-2 first:border-t-0", className)} data-island-card="" {...rest}>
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

/** Several nav rows as one section, under a single hairline. */
export function StatusIslandNavGroup({ children, className }: { children?: ReactNode; className?: string }) {
    return (
        <GroupContext.Provider value={true}>
            <div
                data-island-group=""
                className={cn("shrink-0 border-t border-hairline pt-1 first:border-t-0", className)}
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
    // A row on its own is its own section and draws the hairline; in a group the group does.
    return grouped ? row : <div className="shrink-0 border-t border-hairline pt-1 first:border-t-0">{row}</div>;
}
