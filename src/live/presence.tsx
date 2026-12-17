"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { mayAnimate } from "./burst-core";
import { reducedMotion } from "./ticker";

export interface PresenceProps {
    show: boolean;
    /** How long the exit lasts before the content unmounts (ms); match `--dur-instant`. @defaultValue 120 */
    exitMs?: number;
    /**
     * Data (not the user) decides when this comes and goes: animate only while the screen is calm
     * (`BurstGovernor`); a block that flips with every update is drawn and dropped in place.
     */
    adaptive?: boolean;
    className?: string;
    children: ReactNode;
}

/**
 * Keeps `children` mounted for the exit animation: it enters with YunUI's `motion-enter` (data-state
 * "open") and, when `show` turns false, leaves with `motion-exit` (data-state "closing") before it
 * unmounts. The last content shown stays while closing, since the data behind it may already be gone.
 * Under reduced motion it mounts and unmounts at once.
 */
export function Presence({ show, exitMs = 120, adaptive = false, className, children }: PresenceProps) {
    const [mounted, setMounted] = useState(show);
    // one decision per change of `show`, taken while rendering so the first frame already knows
    const [prev, setPrev] = useState(show);
    const [still, setStill] = useState(false);
    if (prev !== show) {
        setPrev(show);
        setStill(adaptive && !mayAnimate());
    }
    const last = useRef(children);
    if (show) last.current = children;
    useEffect(() => {
        if (show) {
            setMounted(true);
            return;
        }
        if (reducedMotion() || still) {
            setMounted(false);
            return;
        }
        const id = setTimeout(() => setMounted(false), exitMs);
        return () => clearTimeout(id);
    }, [show, exitMs, still]);
    if (!show && (!mounted || still)) return null;
    return (
        <div
            data-yunui="presence"
            data-state={show ? "open" : "closing"}
            className={cn(show ? (still ? "" : "motion-enter") : "motion-exit pointer-events-none", className)}
        >
            {last.current}
        </div>
    );
}
