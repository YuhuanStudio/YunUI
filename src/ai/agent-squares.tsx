"use client";

import { useMemo, useRef, type ReactNode } from "react";
import { useOffScreen } from "../lib/hooks";
import { cn } from "../lib/cn";

// The squares every mark of an agent is drawn from: one agent, a group of them, work handed on, a month of days.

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
export const FAINT = 0.1;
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

export function mark(seed: string) {
    const next = random(seed);
    return { cells: SHAPES[Math.floor(next() * SHAPES.length)], hue: HUES[Math.floor(next() * HUES.length)] };
}

export interface Square {
    /** 0 to 1. */
    ink: number;
    /** Left out, the ink of the text around it. */
    color?: string;
    /** It lights in turn, this many milliseconds into the round. */
    beat?: number;
}

/** A field of `side` by `side` squares. Lights stand still while out of sight and under reduced motion. */
export function Squares({ squares, side, cell, gap }: { squares: readonly Square[]; side: number; cell: number; gap: number }) {
    const ref = useRef<HTMLSpanElement>(null);
    const working = squares.some((square) => square.beat !== undefined);
    const moving = !useOffScreen(ref, working) && working;
    return (
        <span ref={ref} data-cells={side} className="grid" style={{ gap, gridTemplateColumns: `repeat(${side}, ${cell}px)` }}>
            {squares.map(({ ink, color, beat }, i) => {
                const lit = moving && beat !== undefined;
                return (
                    <span
                        key={i}
                        data-off={ink === 1 ? undefined : ""}
                        // Where nothing may move, a working agent keeps its shape rather than fading to the squares' resting ink.
                        className={cn("bg-current transition-[color,opacity] duration-(--dur-slow) motion-reduce:transition-none", lit && "yunui-pixel-cell motion-reduce:opacity-(--ink)!")}
                        style={{
                            width: cell,
                            height: cell,
                            borderRadius: Math.max(1, Math.round(cell * 0.25)),
                            color,
                            opacity: lit ? undefined : ink,
                            ...(lit ? { "--ink": ink === 1 ? 1 : 0.5, "--yunui-pixel-dur": "1400ms", "--yunui-pixel-delay": `${beat}ms` } : undefined),
                        }}
                    />
                );
            })}
        </span>
    );
}

/** Squares in whole pixels that together take about `part` of a tile. */
export function fitSquares(size: number, side: number, part = 0.68) {
    const gap = Math.max(1, Math.round((size * 0.108) / side));
    return { gap, cell: Math.max(2, Math.floor((size * part - (side - 1) * gap) / side)) };
}

/** How light each hue has to be to look as strong as the others: at one lightness yellow and green go to mud. */
const LIGHT: Record<number, number> = { 25: 0.65, 70: 0.74, 115: 0.76, 160: 0.68, 205: 0.68, 250: 0.63, 295: 0.63, 340: 0.66 };
/** A hue of ours. A second member of the same hue stands halfway to the next one, a third is darker, so two are never taken for one. */
export const colouredBy = (hue: number, again = 0) => `oklch(${((LIGHT[hue] ?? 0.66) - (again > 1 ? 0.16 : 0)).toFixed(2)} 0.155 ${(hue + (again % 2) * 22) % 360})`;

/** Which member each square belongs to while there are squares for all: no picture is its own mirror image where it can be helped. */
const SHARES: Record<number, readonly number[]> = {
    1: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    2: [0, 0, -1, 0, -1, 1, -1, 1, 1],
    3: [0, 0, -1, -1, 1, 1, 2, 2, -1],
    4: [0, 0, 1, 2, -1, 1, 2, 3, 3],
    5: [0, -1, 1, -1, 2, -1, 3, -1, 4],
    6: [0, 1, 2, -1, -1, -1, 3, 4, 5],
    7: [0, -1, 1, 2, 3, 4, 5, -1, 6],
    8: [0, 1, 2, 3, -1, 4, 5, 6, 7],
    9: [0, 1, 2, 3, 4, 5, 6, 7, 8],
};
const NOBODY = 0.12;

/** The places of a field from its rim inwards, each ring clockwise from the left. */
const inwards = (side: number) => {
    const middle = (side - 1) / 2;
    return Array.from({ length: side * side }, (_, at) => ({ at, x: (at % side) - middle, y: Math.floor(at / side) - middle }))
        .map(({ at, x, y }) => ({ at, ring: Math.max(Math.abs(x), Math.abs(y)), turn: Math.atan2(y, x) }))
        .sort((a, b) => b.ring - a.ring || a.turn - b.turn)
        .map(({ at }) => at);
};
const PLACES: Record<number, readonly number[]> = { 3: inwards(3), 4: inwards(4), 5: inwards(5) };

/** Where a colour stands on the circle, when it is written so that one can tell (`#rrggbb`, `oklch()`, `hsl()`). */
function hueOf(color: string | undefined): number | undefined {
    const hex = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(color ?? "");
    if (hex) {
        const [r, g, b] = hex.slice(1).map((part) => parseInt(part, 16)) as [number, number, number];
        return ((Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b) * 180) / Math.PI + 360) % 360;
    }
    const angle = /^oklch\([^ ]+ [^ ]+ ([\d.]+)|^hsla?\(([\d.]+)/.exec(color ?? "");
    return angle ? Number(angle[1] ?? angle[2]) : undefined;
}

/** One field for several members: a colour each, in the squares of one mark, and denser once nine are not enough. */
export function sharedMark(members: readonly { color?: string; hue: number; working: boolean }[], widest: 3 | 4 | 5 = 5, taken?: number): { squares: Square[]; side: number } {
    // `taken` is the hue of a leader beside them
    const seen = new Map<number, number>(taken === undefined ? [] : [[taken, 1]]);
    const all = members.map(({ color, hue, working }) => {
        const again = seen.get(hue) ?? 0;
        if (!color) seen.set(hue, again + 1);
        return { color: color ?? colouredBy(hue, again), at: hueOf(color) ?? hue + (again % 2) * 22, working };
    });
    // the light goes from one who works to the next
    let turn = 0;
    const beats = new Map(all.filter((one) => one.working).map((one) => [one, turn++ * 180]));
    const square = (one: (typeof all)[number], k: number): Square => ({ ink: 1, color: one.color, beat: one.working ? beats.get(one)! + k * 60 : undefined });
    const shares = SHARES[all.length];
    if (shares) {
        const own = all.map(() => 0);
        return { side: 3, squares: shares.map((who) => (who < 0 ? { ink: NOBODY } : square(all[who]!, own[who]!++))) };
    }
    const side = Math.min(widest, all.length <= 16 ? 4 : 5);
    const places = PLACES[side]!;
    const ordered = [...all].sort((a, b) => a.at - b.at);
    const squares: Square[] = [];
    places.forEach((at, k) => { squares[at] = square(ordered[Math.floor((k * ordered.length) / places.length)]!, 0); });
    return { side, squares };
}

export interface AgentHandoffProps {
    /** `id` (the seed) and colour of the agent that hands on. */
    from: { id: string; color?: string };
    /** Of the one that takes over. */
    to: { id: string; color?: string };
    /** Under way: the middle column carries it across. */
    active?: boolean;
    /** Under 28px it is two blocks and an arrow. @defaultValue 36 */
    size?: number;
    /** Said to assistive technology ("Research hands on to Writer"). Without it the mark is decoration. */
    label?: string;
    className?: string;
}

/** Work passing from one agent to another, in nine squares: the one at the left, the one at the right, and what is on its way between. */
export function AgentHandoff({ from, to, active = false, size = 36, label, className }: AgentHandoffProps) {
    const squares = useMemo<Square[]>(() => {
        const [a, b] = [from, to].map((agent) => agent.color ?? colouredBy(mark(agent.id).hue)) as [string, string];
        const other = !to.color && !from.color && a === b ? colouredBy(mark(to.id).hue, 1) : b;
        return Array.from({ length: 9 }, (_, i) => {
            const column = i % 3;
            // three lights a step apart, so it reads as falling across and not as a bar that blinks
            return column === 1 ? { ink: active ? 0.35 : NOBODY, color: active ? other : undefined, beat: active ? Math.floor(i / 3) * 160 : undefined } : { ink: 1, color: column ? other : a };
        });
    }, [from.id, from.color, to.id, to.color, active]); // eslint-disable-line react-hooks/exhaustive-deps
    if (size < 28) {
        // nine squares are dust here: the two colours and which way it goes, without a tile that takes the room
        const [a, b] = [squares[0]!.color, squares[2]!.color];
        const wide = Math.round(size * 0.3);
        const block = { width: wide, height: Math.round(size * 0.6), borderRadius: Math.max(1, Math.round(wide * 0.3)) };
        return (
            <span data-yunui="agent-handoff" data-size="small" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={cn("inline-flex shrink-0 items-center justify-between align-middle text-muted-foreground", className)} style={{ width: size, height: size }}>
                <span style={{ ...block, background: a }} />
                <svg viewBox="0 0 4 8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={cn("rtl:-scale-x-100", active && "motion-safe:animate-pulse")} style={{ width: size * 0.2, height: size * 0.4, color: active ? b : undefined }}><path d="M1 1l2.2 3L1 7" /></svg>
                <span style={{ ...block, background: b }} />
            </span>
        );
    }
    return <Ground name="agent-handoff" size={size} label={label} className={className}><Squares squares={squares} side={3} {...fitSquares(size, 3)} /></Ground>;
}

export interface AgentActivityProps {
    /** How busy each day was, 0 to 1, oldest first. Up to 25 are drawn, the latest last. */
    days: readonly number[];
    color?: string;
    /** @defaultValue 36 */
    size?: number;
    /** Said to assistive technology ("Busy on 12 of the last 25 days"). Without it the mark is decoration. */
    label?: string;
    className?: string;
}

/** The last days of an agent as one tile: a square a day, the busier the fuller. For a calendar one can read, see `ArchiveCalendar`. */
export function AgentActivity({ days, color, size = 36, label, className }: AgentActivityProps) {
    const side = days.length <= 9 ? 3 : days.length <= 16 ? 4 : 5;
    const shown = days.slice(-side * side);
    // four steps: more cannot be told apart at this size
    const squares = Array.from({ length: side * side }, (_, i): Square => {
        const day = shown[i - (side * side - shown.length)];
        return { ink: day === undefined || day <= 0 ? NOBODY : [0.35, 0.65, 1][Math.min(2, Math.floor(day * 3))]!, color };
    });
    return <Ground name="agent-activity" size={size} label={label} className={className}><Squares squares={squares} side={side} {...fitSquares(size, side)} /></Ground>;
}

function Ground({ name, size, label, className, children }: { name: string; size: number; label?: string; className?: string; children: ReactNode }) {
    return (
        <span data-yunui={name} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={cn("inline-flex shrink-0 items-center justify-center bg-tile align-middle text-foreground", className)} style={{ width: size, height: size, borderRadius: Math.round(size * 0.25) }}>
            {children}
        </span>
    );
}
