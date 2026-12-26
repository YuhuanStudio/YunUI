"use client";

import { useMemo, useRef } from "react";
import { useOffScreen } from "../lib/hooks";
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
    /** A colour the host gives this agent, as any CSS colour; wins over `tone`. */
    color?: string;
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

/** Whole pixels, or the squares blur. */
const cellOf = (size: number) => (size <= 20 ? 4 : Math.round(size * 0.19));

/** The nine squares alone, without a ground: `AgentAvatar` puts one under them, `AgentAvatarGroup` one under several. */
function Cells({ seed, size, tone, color, working }: { seed: string; size: number; tone: "ink" | "color"; color?: string; working: boolean }) {
    const ref = useRef<HTMLSpanElement>(null);
    const { cells, hue } = useMemo(() => mark(seed), [seed]);
    const moving = !useOffScreen(ref, working) && working;
    const cell = cellOf(size);
    return (
        <span ref={ref} data-cells className="grid grid-cols-3" style={{ gap: Math.max(1, Math.round(size * 0.04)), ...inkOf(tone, color, hue) }}>
            {cells.map((ink, i) => (
                <span
                    key={i}
                    data-off={ink === 1 ? undefined : ""}
                    // Where nothing may move, a working agent keeps its shape rather than fading to the squares' resting ink.
                    className={cn("bg-current", moving && "yunui-pixel-cell motion-reduce:opacity-(--ink)!")}
                    style={{
                        width: cell,
                        height: cell,
                        borderRadius: Math.max(1, Math.round(cell * 0.25)),
                        opacity: moving ? undefined : ink,
                        ["--ink" as string]: ink,
                        ["--yunui-pixel-dur" as string]: "1400ms",
                        ["--yunui-pixel-delay" as string]: `${i * 100}ms`,
                    }}
                />
            ))}
        </span>
    );
}

const inkOf = (tone: "ink" | "color", color: string | undefined, hue: number) => (color ? { color } : tone === "color" ? { color: `oklch(0.62 0.14 ${hue})` } : undefined);

/**
 * An agent's mark, from a seed: a shape of its own out of nine squares, the squares of `AgentLoading` and the context
 * meter. At work the full ones light in turn, as while loading. The idea of a seeded mark with idle, working and
 * waiting states follows Beautiful UI's `AgentAvatar.tsx` (commit d89776f, MIT); the drawing is YunUI's own.
 */
export function AgentAvatar({ seed, size = 28, tone = "ink", color, state = "idle", label, className }: AgentAvatarProps) {
    const hue = useMemo(() => mark(seed).hue, [seed]);
    const dot = Math.max(7, Math.min(16, Math.round(size * 0.26)));
    // The dot sits on the corner; the tile is cut away around it, so it needs no rim of any surface's colour.
    const at = Math.round(dot * 0.3);
    const waiting = state === "waiting";
    const cut = waiting ? `radial-gradient(circle at ${size - at}px ${at}px, transparent ${dot / 2 + 1.5}px, #000 ${dot / 2 + 2}px)` : undefined;
    return (
        <span
            data-yunui="agent-avatar"
            data-state={state}
            data-tone={tone}
            role={label ? "img" : undefined}
            aria-label={label}
            aria-hidden={label ? undefined : true}
            className={cn("relative inline-flex shrink-0 align-middle text-foreground", className)}
            style={{ width: size, height: size, ...inkOf(tone, color, hue) }}
        >
            <span
                aria-hidden="true"
                className={cn("flex size-full items-center justify-center bg-tile", size <= 20 ? "rounded-md" : size <= 36 ? "rounded-lg" : size <= 44 ? "rounded-xl" : "rounded-2xl")}
                style={cut ? { maskImage: cut, WebkitMaskImage: cut } : undefined}
            >
                <Cells seed={seed} size={size} tone={tone} color={color} working={state === "working"} />
            </span>
            {waiting ? <span data-dot className="absolute rounded-full bg-(--warning)" style={{ width: dot, height: dot, right: at - dot / 2, top: at - dot / 2 }} /> : null}
        </span>
    );
}

export interface AgentAvatarGroupProps {
    /** The members, in order; the first four are drawn. `id` is the seed of a mark, as in `AgentAvatar`. */
    agents: readonly { id: string; color?: string; tone?: "ink" | "color"; state?: "idle" | "working" }[];
    /** Side of the tile, in px. @defaultValue 36 */
    size?: number;
    className?: string;
}

/**
 * Two to four agents on one tile, for a group of them; one alone is its `AgentAvatar`. Decoration: the group's name
 * stands beside it as text. (`AvatarGroup` overlaps round pictures and would cover the marks.)
 */
export function AgentAvatarGroup({ agents, size = 36, className }: AgentAvatarGroupProps) {
    if (!agents.length) return null;
    if (agents.length === 1) {
        const [{ id, color, tone, state }] = agents;
        return <AgentAvatar seed={id} color={color} tone={tone} state={state} size={size as AgentAvatarSize} className={className} />;
    }
    const large = size > 44;
    const shown = agents.slice(0, 4);
    const rows = shown.length === 2 ? [shown] : shown.length === 3 ? [shown.slice(0, 1), shown.slice(1)] : [shown.slice(0, 2), shown.slice(2)];
    const gap = large ? "gap-1.5" : "gap-0.5";
    return (
        <span
            data-yunui="agent-avatar-group"
            aria-hidden="true"
            className={cn("inline-flex shrink-0 flex-col items-center justify-center bg-tile align-middle text-foreground", large ? "rounded-2xl" : "rounded-lg", gap, className)}
            style={{ width: size, height: size }}
        >
            {rows.map((row, i) => (
                <span key={i} className={cn("flex", gap)}>
                    {row.map((agent) => <Cells key={agent.id} seed={agent.id} size={large ? 32 : 16} tone={agent.tone ?? "ink"} color={agent.color} working={agent.state === "working"} />)}
                </span>
            ))}
        </span>
    );
}
