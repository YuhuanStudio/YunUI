"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "../lib/cn";

export type AgentAvatarSize = 20 | 28 | 36 | 44 | 104;
export type AgentAvatarState = "idle" | "working" | "waiting";

export interface AgentAvatarProps {
    /** The same seed always draws the same mark: an agent's id or name. */
    seed: string;
    /** @defaultValue 28 */
    size?: AgentAvatarSize;
    /** Ink, or a colour of its own. @defaultValue "ink" */
    tone?: "ink" | "color";
    /** `working` lights the squares in turn while on screen; `waiting` adds a dot. @defaultValue "idle" */
    state?: AgentAvatarState;
    /** Names the face for assistive technology. Without it the mark is decoration. */
    label?: string;
    className?: string;
}

/** FNV-1a, then mulberry32: stable across server and browser. */
function random(seed: string) {
    let a = 0x811c9dc5;
    for (let i = 0; i < seed.length; i++) a = Math.imul(a ^ seed.charCodeAt(i), 0x01000193);
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** Nine inks in an order of the seed's own: the same amount of ink in every mark, so none shouts. */
const INKS = [1, 0.82, 0.64, 0.48, 0.34, 0.24, 0.16, 0.1, 0.1];

function inks(seed: string) {
    const next = random(seed);
    const order = [...INKS];
    for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
    }
    return { order, hue: Math.floor(next() * 360) };
}

/**
 * An agent's mark, from a seed: nine squares in an order of ink that is its own, the squares of `AgentLoading` and the
 * context meter. At work they light in turn, as while loading. The idea of a seeded mark with idle, working and waiting
 * states follows Beautiful UI's `AgentAvatar.tsx` (commit d89776f, MIT); the drawing is YunUI's own.
 */
export function AgentAvatar({ seed, size = 28, tone = "ink", state = "idle", label, className }: AgentAvatarProps) {
    const ref = useRef<HTMLSpanElement>(null);
    const [visible, setVisible] = useState(true);
    const working = state === "working";
    const { order, hue } = useMemo(() => inks(seed), [seed]);

    useEffect(() => {
        const element = ref.current;
        if (!working || !element || typeof IntersectionObserver === "undefined") return;
        const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
        observer.observe(element);
        return () => observer.disconnect();
    }, [working]);

    // Whole pixels, or the squares blur.
    const cell = Math.max(3, Math.round(size * 0.17));
    const gap = Math.max(1, Math.round(size * 0.045));
    const dot = Math.max(6, Math.min(16, Math.round(size * 0.24)));
    return (
        <span
            ref={ref}
            data-yunui="agent-avatar"
            data-state={state}
            data-tone={tone}
            role={label ? "img" : undefined}
            aria-label={label}
            aria-hidden={label ? undefined : true}
            className={cn("relative inline-flex shrink-0 items-center justify-center bg-tile align-middle text-foreground", size <= 20 ? "rounded-md" : size <= 36 ? "rounded-lg" : size <= 44 ? "rounded-xl" : "rounded-2xl", className)}
            style={{ width: size, height: size, ...(tone === "color" ? { color: `oklch(0.62 0.17 ${hue})` } : undefined) }}
        >
            <span aria-hidden="true" data-cells className="grid grid-cols-3" style={{ gap }}>
                {order.map((ink, i) => (
                    <span
                        key={i}
                        className={cn("bg-current", working && visible && "yunui-pixel-cell")}
                        style={{
                            width: cell,
                            height: cell,
                            borderRadius: Math.max(1, Math.round(cell * 0.25)),
                            opacity: working && visible ? undefined : ink,
                            ["--yunui-pixel-dur" as string]: "1400ms",
                            ["--yunui-pixel-delay" as string]: `${Math.round((1 - ink) * 900)}ms`,
                        }}
                    />
                ))}
            </span>
            {state === "waiting" ? <span data-dot className="absolute -right-0.5 -top-0.5 rounded-full border-2 border-card bg-(--warning)" style={{ width: dot, height: dot }} /> : null}
        </span>
    );
}
