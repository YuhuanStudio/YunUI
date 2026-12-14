"use client";

import { useState, useRef, useEffect, type ReactNode } from "react";
import { cn } from "../lib/cn";

/** A horizontally-scrolling strip with an always-visible, drag-able scrollbar that
 *  works in EVERY browser — including iOS Safari, which renders neither
 *  `::-webkit-scrollbar` nor `scrollbar-width`. We hide the native bar and draw our
 *  own thumb synced to scrollLeft; native touch-swipe + trackpad scrolling still
 *  work, and the thumb is pointer-draggable for mouse users who can't wheel sideways. */
export function HScrollRow({ children, className }: { children: ReactNode; className?: string }) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [thumb, setThumb] = useState({ w: 0, x: 0, show: false });

    const sync = () => {
        const el = scrollRef.current;
        if (!el) return;
        const { scrollWidth, clientWidth, scrollLeft } = el;
        const overflow = scrollWidth - clientWidth;
        if (overflow <= 1) {
            setThumb((t) => (t.show ? { w: 0, x: 0, show: false } : t));
            return;
        }
        const w = Math.max((clientWidth / scrollWidth) * clientWidth, 28);
        const x = (scrollLeft / overflow) * (clientWidth - w);
        setThumb({ w, x, show: true });
    };

    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        sync();
        el.addEventListener("scroll", sync, { passive: true });
        // Resync on width changes of the strip AND its content (chips added/removed).
        const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : null;
        ro?.observe(el);
        if (el.firstElementChild) ro?.observe(el.firstElementChild);
        return () => {
            el.removeEventListener("scroll", sync);
            ro?.disconnect();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const onThumbDown = (e: React.PointerEvent<HTMLDivElement>) => {
        const el = scrollRef.current;
        if (!el) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        const startX = e.clientX;
        const startScroll = el.scrollLeft;
        const move = (ev: PointerEvent) => {
            const { scrollWidth, clientWidth } = el;
            const w = Math.max((clientWidth / scrollWidth) * clientWidth, 28);
            const travel = clientWidth - w;
            if (travel <= 0) return;
            el.scrollLeft = startScroll + ((ev.clientX - startX) / travel) * (scrollWidth - clientWidth);
        };
        const up = () => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
    };

    return (
        <div className="relative">
            <div
                ref={scrollRef}
                className={cn(
                    "overflow-x-auto overflow-y-hidden overscroll-x-contain touch-pan-x [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
                    className,
                )}
            >
                {children}
            </div>
            {thumb.show && (
                <div
                    onPointerDown={onThumbDown}
                    role="scrollbar"
                    aria-orientation="horizontal"
                    aria-hidden
                    className="absolute bottom-0 left-0 h-1.5 rounded-full bg-muted-foreground/40 hover:bg-muted-foreground/60 active:bg-muted-foreground/70 cursor-grab active:cursor-grabbing touch-none transition-colors"
                    style={{ width: `${thumb.w}px`, transform: `translateX(${thumb.x}px)` }}
                />
            )}
        </div>
    );
}
