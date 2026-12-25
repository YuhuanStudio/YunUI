"use client";

import { useEffect, useRef, useState, useId } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useBodyScrollLock, useFocusTrap } from "../lib/hooks";
import { cn } from "../lib/cn";
import { ScrollFade } from "./scroll-fade";
import { dialogClass, IconAction } from "./parts";
import { bodyTopClass, footerClass, headerClass, headerLineClass, scrimClass, subtitleClass, titleClass, useLayerEscape } from "./modal/anatomy";

interface SheetProps {
    /** Whether the sheet is open (controlled). */
    open: boolean;
    /** Called when the sheet should close (backdrop click, escape, close button). */
    onClose: () => void;
    children: React.ReactNode;
    /** Optional header title. */
    title?: string;
    /** Accessible name for the close button. The library ships no copy of its
     *  own; the English default only keeps it usable untranslated. */
    closeLabel?: string;
    /** Hide on large screens (`lg`+) — for mobile-only drawers (e.g. a sidebar
     *  that's permanent on desktop). @defaultValue false (shows on all sizes). */
    mobileOnly?: boolean;
    /** Optional secondary line under the title (12px, muted). */
    description?: string;
    /** Sticky footer actions, pinned under the scrolling body. */
    footer?: React.ReactNode;
    /** Extra classes for the panel, merged last (so they win over the defaults). The
     *  default is a `24rem` card from `sm` up, so a wider drawer overrides at that
     *  breakpoint: `className="sm:w-[min(480px,calc(100vw-1.5rem))] sm:max-w-none"`. */
    className?: string;
}

/** Floating card panel. On phones (< `sm`) it is a content-height bottom card with
 *  a grabber that closes on swipe-down; from `sm` up it is an inset side card on the
 *  right. Header = title (14/600) + optional description + close; `footer` is sticky;
 *  the body fades at its bottom edge. Enter 280 ms expo ease-out, exit 200 ms ease-in (motion tokens); opacity only under
 *  reduced motion. Set `mobileOnly` to hide it on `lg`+. */
export function Sheet({ open, onClose, children, title, description, footer, closeLabel, mobileOnly = false, className }: SheetProps) {
    const drag = useRef<{ y: number; dy: number } | null>(null);
    const onDragStart = (e: React.PointerEvent) => {
        if (e.pointerType === "mouse" || (e.target as HTMLElement).closest("button")) return;
        drag.current = { y: e.clientY, dy: 0 };
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        if (panelRef.current) panelRef.current.style.transition = "none";
    };
    const onDragMove = (e: React.PointerEvent) => {
        const d = drag.current;
        if (!d || !panelRef.current) return;
        d.dy = Math.max(0, e.clientY - d.y);
        panelRef.current.style.transform = `translateY(${d.dy}px)`;
    };
    const onDragEnd = () => {
        const d = drag.current;
        drag.current = null;
        const el = panelRef.current;
        if (!d || !el) return;
        el.style.transition = "";
        el.style.transform = "";
        if (d.dy > 80) onClose();
    };
    const [mounted, setMounted] = useState(false);
    const panelRef = useRef<HTMLDivElement>(null);
    const titleId = useId();

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    const [scrolled, setScrolled] = useState(false);
    useLayerEscape(open, onClose, panelRef);
    useBodyScrollLock(open);
    // a11y: trap Tab inside the drawer and restore focus to the opener on close.
    // `mounted` is part of the flag so the effect (re-)runs after the portal
    // renders and the panel ref is actually attached.
    useFocusTrap(panelRef, open && mounted, "container");

    // Presence without a motion library: `present` keeps the portal alive while the
    // exit transition runs, `shown` drives the CSS transition (opacity / translate).
    const [present, setPresent] = useState(open);
    const [shown, setShown] = useState(false);
    useEffect(() => {
        if (open) {
            setPresent(true);
            setScrolled(false);
            const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
            return () => cancelAnimationFrame(id);
        }
        setShown(false);
        const id = window.setTimeout(() => setPresent(false), 220);
        return () => window.clearTimeout(id);
    }, [open]);

    if (!mounted) return null;

    return createPortal(
        <>
            {present && (
                <>
                    {/* Backdrop */}
                    <div
                        data-state={shown && open ? "open" : "closed"}
                        className={cn(
                            "fixed inset-0 transition-opacity motion-reduce:transition-none",
                            scrimClass,
                            shown && open ? "duration-(--dur-slow) ease-(--ease-out)" : "duration-(--dur-base) ease-(--ease-in)",
                            shown && open ? "opacity-100" : "opacity-0",
                            mobileOnly && "lg:hidden",
                        )}
                        /* The page's own bars sit at 50; later in the document wins, so the scrim covers them. */
                        style={{ zIndex: 50 }}
                        onClick={onClose}
                        aria-hidden="true"
                    />
                    {/* Panel */}
                    <div
                        ref={panelRef}
                        data-state={shown && open ? "open" : "closed"}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby={title ? titleId : undefined}
                        tabIndex={-1}
                        /* A floating, fully-rounded drawer (inset from the
                           edges) — the dialog surface
                           instead of a flat edge-to-edge white slab. */
                        className={cn(
                            "fixed inset-x-2 bottom-2 max-h-[85dvh] sm:inset-x-auto sm:inset-y-3 sm:right-3 sm:max-h-none sm:w-[24rem] sm:max-w-[calc(100vw-1.5rem)]",
                            dialogClass,
                            "flex flex-col overflow-hidden outline-none",
                            "transition-[transform,opacity] motion-reduce:transition-none",
                            shown && open
                                ? "translate-y-0 opacity-100 duration-(--dur-slow) ease-(--ease-out) sm:translate-x-0"
                                : "translate-y-[110%] opacity-0 duration-(--dur-base) ease-(--ease-in) sm:translate-y-0 sm:translate-x-[110%]",
                            mobileOnly && "lg:hidden",
                            className,
                        )}
                        style={{ zIndex: 50 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Grabber + header form the swipe-to-close handle on touch. */}
                        <div
                            className="shrink-0 touch-none"
                            onPointerDown={onDragStart}
                            onPointerMove={onDragMove}
                            onPointerUp={onDragEnd}
                            onPointerCancel={onDragEnd}
                        >
                            <div className="sm:hidden flex justify-center pt-2" aria-hidden="true" data-sheet-grabber>
                                <span className="h-1 w-9 rounded-full bg-border" />
                            </div>
                            <div className={cn(headerClass, headerLineClass(scrolled))}>
                                <div className="min-w-0 flex-1">
                                    {title && <h2 id={titleId} className={titleClass}>{title}</h2>}
                                    {description && <p className={subtitleClass}>{description}</p>}
                                </div>
                                <IconAction size="md" label={closeLabel ?? "Close"} onClick={onClose} className="-mr-1.5">
                                    <X aria-hidden />
                                </IconAction>
                            </div>
                        </div>
                        <ScrollFade
                            className={cn("min-h-0 flex-1 px-5 pb-5", bodyTopClass(!!description))}
                            onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}
                        >
                            {children}
                        </ScrollFade>
                        {footer && (
                            <div data-sheet-footer className={footerClass}>
                                {footer}
                            </div>
                        )}
                    </div>
                </>
            )}
        </>,
        document.body
    );
}
