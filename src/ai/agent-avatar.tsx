"use client";

import { useMemo, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { colouredBy, FAINT, fitSquares, mark, sharedMark, Squares, type Square } from "./agent-squares";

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
    /** How far a piece of work is, 0 to 1: the squares fill in reading order instead of drawing the mark, and one more is lit while `working`. */
    progress?: number;
    /** Names the agent for assistive technology. Without it the mark is decoration. */
    label?: string;
    className?: string;
}

/** Whole pixels, or the squares blur. */
const cellOf = (size: number) => ({ cell: size <= 20 ? 4 : Math.round(size * 0.19), gap: Math.max(1, Math.round(size * 0.04)) });

const inkOf = (tone: "ink" | "color", color: string | undefined, hue: number) => (color ? { color } : tone === "color" ? { color: colouredBy(hue) } : undefined);

/**
 * An agent's mark, from a seed: a shape of its own out of nine squares, the squares of `AgentLoading` and the context
 * meter. At work the full ones light in turn, as while loading. The idea of a seeded mark with idle, working and
 * waiting states follows Beautiful UI's `AgentAvatar.tsx` (commit d89776f, MIT); the drawing is YunUI's own.
 */
export function AgentAvatar({ seed, size = 28, tone = "ink", color, state = "idle", progress, label, className }: AgentAvatarProps) {
    const { cells, hue } = useMemo(() => mark(seed), [seed]);
    const working = state === "working";
    const squares = useMemo<Square[]>(() => {
        if (progress === undefined) return cells.map((ink, i) => ({ ink, beat: working && ink === 1 ? i * 100 : undefined }));
        // a ninth is a square: none is full before its ninth is done, and work begun shows as the next one
        const done = Math.floor(Math.min(1, Math.max(0, progress)) * 9 + 1e-9);
        return cells.map((_, i) => ({ ink: i < done ? 1 : FAINT, beat: working && i === done ? 0 : undefined }));
    }, [cells, progress, working]);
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
                <Squares squares={squares} side={3} {...cellOf(size)} />
            </span>
            {waiting ? <span data-dot className="absolute rounded-full bg-(--warning)" style={{ width: dot, height: dot, right: at - dot / 2, top: at - dot / 2 }} /> : null}
        </span>
    );
}

export interface AgentAvatarGroupMember {
    /** The seed of the member's mark and colour, as in `AgentAvatar`. */
    id: string;
    /** Its own colour, as any CSS colour. Left out, the one its seed gives. */
    color?: string;
    state?: AgentAvatarState;
}

export interface AgentAvatarGroupProps {
    /** The members, in order. Any number: the drawing grows with it. */
    agents: readonly AgentAvatarGroupMember[];
    /** `id` of the one who leads: drawn whole, with the rest as a badge on its corner; under 44px the first of the shared squares. */
    lead?: string;
    /** Side of the tile, in px. @defaultValue 36 */
    size?: number;
    className?: string;
}

/**
 * A group of agents as one mark of the same squares, drawn by how many there are: one is itself; two to nine share the
 * nine squares, a colour each; more grow a denser field with like colours side by side. A leader is drawn whole and
 * wears the others as a badge. Whoever works has its squares lit, one member after another. Decoration: write the
 * group's name beside it. (`AvatarGroup` overlaps round pictures.)
 */
export function AgentAvatarGroup({ agents, lead, size = 36, className }: AgentAvatarGroupProps) {
    const first = lead === undefined ? undefined : agents.find((agent) => agent.id === lead);
    // in a small tile a badge is dust and the mark reads as the leader alone: they share the squares, the leader first
    const leader = size < 44 ? undefined : first;
    const others = first ? agents.filter((agent) => agent !== first) : agents;
    const team = first && !leader ? [first, ...others] : others;
    if (!agents.length) return null;
    if (agents.length === 1) {
        const { id, color, state } = agents[0]!;
        return <AgentAvatar seed={id} color={color} tone="color" state={state} size={size as AgentAvatarSize} className={className} />;
    }
    const hues = team.map((agent) => mark(agent.id).hue);
    const waiting = agents.some((agent) => agent.state === "waiting");
    const members = team.map((agent, i) => ({ color: agent.color, hue: hues[i]!, working: agent.state === "working" }));
    const badge = Math.round(size * 0.5);
    // a badge takes as fine a field as it has pixels for
    const { squares, side } = sharedMark(members, leader ? (badge >= 32 ? 5 : badge >= 20 ? 4 : 3) : 5, leader && !leader.color ? mark(leader.id).hue : undefined);
    if (!leader)
        return (
            <Tile size={size} waiting={waiting} className={className}>
                <Squares squares={squares} side={side} {...fitSquares(size, side)} />
            </Tile>
        );
    const out = Math.round(size * 0.13);
    const { cells, hue } = mark(leader.id);
    const at = `calc(100% - ${badge / 2 - out}px)`;
    const rim = badge / 2 + Math.max(1.5, size * 0.035);
    return (
        <Tile
            size={size}
            waiting={waiting}
            className={className}
            // cut away round the badge, as round the waiting dot, so it needs no rim of any surface's colour
            cut={`radial-gradient(circle at ${at} ${at}, transparent ${rim}px, #000 ${rim + 0.5}px)`}
            badge={
                <span className="absolute flex items-center justify-center rounded-full bg-tile" style={{ width: badge, height: badge, right: -out, bottom: -out }}>
                    <Squares squares={squares} side={side} {...fitSquares(badge, side, 0.72)} />
                </span>
            }
        >
            <span className="contents" style={{ color: leader.color ?? colouredBy(hue) }}>
                <Squares squares={cells.map((ink, i) => ({ ink, beat: leader.state === "working" && ink === 1 ? i * 100 : undefined }))} side={3} {...fitSquares(size, 3, 0.62)} />
            </span>
        </Tile>
    );
}

function Tile({ size, waiting, cut, badge, className, children }: { size: number; waiting: boolean; cut?: string; badge?: ReactNode; className?: string; children: ReactNode }) {
    const dot = Math.max(7, Math.min(16, Math.round(size * 0.26)));
    const at = Math.round(dot * 0.3);
    const masks = [cut, waiting ? `radial-gradient(circle at ${size - at}px ${at}px, transparent ${dot / 2 + 1.5}px, #000 ${dot / 2 + 2}px)` : undefined].filter(Boolean).join(", ");
    return (
        <span data-yunui="agent-avatar-group" data-state={waiting ? "waiting" : undefined} aria-hidden="true" className={cn("relative inline-flex shrink-0 align-middle text-foreground", className)} style={{ width: size, height: size }}>
            <span className="flex size-full items-center justify-center bg-tile" style={{ borderRadius: Math.round(size * 0.25), ...(masks ? { maskImage: masks, WebkitMaskImage: masks, maskComposite: "intersect", WebkitMaskComposite: "source-in" } : undefined) }}>
                {children}
            </span>
            {badge}
            {waiting ? <span data-dot className="absolute rounded-full bg-(--warning)" style={{ width: dot, height: dot, right: at - dot / 2, top: at - dot / 2 }} /> : null}
        </span>
    );
}
