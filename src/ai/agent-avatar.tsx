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
    /** Names the agent for assistive technology. Without it the mark is decoration. */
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

/** The four pairs of squares that change places when the mark is turned half round. The middle one stays. */
const PAIRS = [[0, 8], [2, 6], [1, 7], [3, 5]] as const;
const FAINT = 0.1;
const HALF = 0.42;

/**
 * Every shape a mark can have, as the ink of nine squares. Each reads the same upside down and none is its own mirror
 * image: what has no head, no feet and no two sides alike is never taken for a face or a figure. One pair that is not
 * full may stand at half ink, for more marks that differ in black alone.
 */
const SHAPES: readonly (readonly number[])[] = [0, 1].flatMap((corner) => Array.from({ length: 8 }, (_, n) => n).flatMap((n) => {
    const full = [corner === 0, corner === 1, Boolean(n & 1), Boolean(n & 2)];
    const middle = Boolean(n & 4);
    if (n === 0) return [];
    const draw = (half: number) => {
        const ink = Array<number>(9).fill(FAINT);
        PAIRS.forEach((pair, k) => pair.forEach((at) => { ink[at] = full[k] ? 1 : k === half ? HALF : FAINT; }));
        ink[4] = middle ? 1 : FAINT;
        return ink;
    };
    return [draw(-1), ...[2, 3].filter((k) => !full[k]).map(draw)];
}));

/** Eight hues an eighth of the circle apart, at one lightness and one chroma, so none shouts. */
const HUES = [25, 70, 115, 160, 205, 250, 295, 340];

function mark(seed: string) {
    const next = random(seed);
    return { cells: SHAPES[Math.floor(next() * SHAPES.length)], hue: HUES[Math.floor(next() * HUES.length)] };
}

/**
 * An agent's mark, from a seed: a shape of its own out of nine squares, the squares of `AgentLoading` and the context
 * meter. At work the full ones light in turn, as while loading. The idea of a seeded mark with idle, working and
 * waiting states follows Beautiful UI's `AgentAvatar.tsx` (commit d89776f, MIT); the drawing is YunUI's own.
 */
export function AgentAvatar({ seed, size = 28, tone = "ink", state = "idle", label, className }: AgentAvatarProps) {
    const ref = useRef<HTMLSpanElement>(null);
    const [visible, setVisible] = useState(true);
    const working = state === "working";
    const { cells, hue } = useMemo(() => mark(seed), [seed]);

    useEffect(() => {
        const element = ref.current;
        if (!working || !element || typeof IntersectionObserver === "undefined") return;
        const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
        observer.observe(element);
        return () => observer.disconnect();
    }, [working]);

    // Whole pixels, or the squares blur.
    const cell = size <= 20 ? 4 : Math.round(size * 0.19);
    const gap = Math.max(1, Math.round(size * 0.04));
    const dot = Math.max(7, Math.min(16, Math.round(size * 0.26)));
    // The dot sits on the corner; the tile is cut away around it, so it needs no rim of any surface's colour.
    const at = Math.round(dot * 0.3);
    const waiting = state === "waiting";
    const cut = waiting ? `radial-gradient(circle at ${size - at}px ${at}px, transparent ${dot / 2 + 1.5}px, #000 ${dot / 2 + 2}px)` : undefined;
    return (
        <span
            ref={ref}
            data-yunui="agent-avatar"
            data-state={state}
            data-tone={tone}
            role={label ? "img" : undefined}
            aria-label={label}
            aria-hidden={label ? undefined : true}
            className={cn("relative inline-flex shrink-0 align-middle text-foreground", className)}
            style={{ width: size, height: size, ...(tone === "color" ? { color: `oklch(0.62 0.14 ${hue})` } : undefined) }}
        >
            <span
                aria-hidden="true"
                className={cn("flex size-full items-center justify-center bg-tile", size <= 20 ? "rounded-md" : size <= 36 ? "rounded-lg" : size <= 44 ? "rounded-xl" : "rounded-2xl")}
                style={cut ? { maskImage: cut, WebkitMaskImage: cut } : undefined}
            >
                <span data-cells className="grid grid-cols-3" style={{ gap }}>
                    {cells.map((ink, i) => (
                        <span
                            key={i}
                            data-off={ink === 1 ? undefined : ""}
                            // Where nothing may move, a working agent keeps its shape rather than fading to the squares' resting ink.
                            className={cn("bg-current", working && visible && "yunui-pixel-cell motion-reduce:opacity-(--ink)!")}
                            style={{
                                width: cell,
                                height: cell,
                                borderRadius: Math.max(1, Math.round(cell * 0.25)),
                                opacity: working && visible ? undefined : ink,
                                ["--ink" as string]: ink,
                                ["--yunui-pixel-dur" as string]: "1400ms",
                                ["--yunui-pixel-delay" as string]: `${i * 100}ms`,
                            }}
                        />
                    ))}
                </span>
            </span>
            {waiting ? <span data-dot className="absolute rounded-full bg-(--warning)" style={{ width: dot, height: dot, right: at - dot / 2, top: at - dot / 2 }} /> : null}
        </span>
    );
}
