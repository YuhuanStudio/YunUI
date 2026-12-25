"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "../lib/cn";

export type AgentAvatarSize = 20 | 28 | 36 | 44 | 104;
export type AgentAvatarState = "idle" | "working" | "waiting";

export interface AgentAvatarProps {
    /** The same seed always draws the same face: an agent's id or name. */
    seed: string;
    /** @defaultValue 28 */
    size?: AgentAvatarSize;
    /** Ink bubbles, or coloured ones. @defaultValue "ink" */
    tone?: "ink" | "color";
    /** `working` turns the bubbles slowly while on screen; `waiting` adds a dot. @defaultValue "idle" */
    state?: AgentAvatarState;
    /** Names the face for assistive technology. Without it the face is decoration. */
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

function bubbles(seed: string, tone: "ink" | "color") {
    const next = random(seed);
    const between = (min: number, max: number) => Math.round(min + next() * (max - min));
    const hue = between(0, 359);
    // One bubble to each quarter, so no seed comes out empty or solid.
    return [[18, 18], [62, 20], [20, 62], [58, 60]].map(([x, y], i) => {
        const ink = tone === "color"
            ? `oklch(${between(62, 80)}% 0.16 ${(hue + i * between(25, 70)) % 360})`
            : `color-mix(in srgb, currentColor ${between(22, 78)}%, transparent)`;
        const radius = between(18, 36);
        return `radial-gradient(circle at ${x + between(0, 22)}% ${y + between(0, 22)}%, ${ink} 0 ${radius - 8}%, transparent ${radius + 6}%)`;
    }).join(", ");
}

/**
 * A face for an agent, grown from a seed: a few CSS gradients, no canvas, and nothing runs unless it is working.
 * The idea of a seeded marble with idle, working and waiting states follows Beautiful UI's `AgentAvatar.tsx`
 * (commit d89776f, MIT); the drawing is YunUI's own.
 */
export function AgentAvatar({ seed, size = 28, tone = "ink", state = "idle", label, className }: AgentAvatarProps) {
    const ref = useRef<HTMLSpanElement>(null);
    const [visible, setVisible] = useState(true);
    const working = state === "working";

    useEffect(() => {
        const element = ref.current;
        if (!working || !element || typeof IntersectionObserver === "undefined") return;
        const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
        observer.observe(element);
        return () => observer.disconnect();
    }, [working]);

    const dot = Math.max(6, Math.min(16, Math.round(size * 0.24)));
    const bubbleStyle: CSSProperties = { backgroundImage: bubbles(seed, tone), animationPlayState: visible ? "running" : "paused" };

    return (
        <span
            ref={ref}
            data-yunui="agent-avatar"
            data-state={state}
            data-tone={tone}
            role={label ? "img" : undefined}
            aria-label={label}
            aria-hidden={label ? undefined : true}
            className={cn("relative inline-block shrink-0 align-middle text-foreground", className)}
            style={{ width: size, height: size }}
        >
            <span className="absolute inset-0 overflow-hidden rounded-full border border-border bg-muted">
                <span data-bubbles className={cn("absolute -inset-[12%]", working && "motion-safe:animate-[spin_7s_linear_infinite]")} style={bubbleStyle} />
                <span className="absolute inset-0 rounded-full" style={{ backgroundImage: "radial-gradient(circle at 34% 26%, color-mix(in srgb, var(--bg-card) 75%, transparent) 0 6%, transparent 32%)" }} />
            </span>
            {state === "waiting" ? <span data-dot className="absolute -right-px -top-px rounded-full border-2 border-card bg-(--warning)" style={{ width: dot, height: dot }} /> : null}
        </span>
    );
}
