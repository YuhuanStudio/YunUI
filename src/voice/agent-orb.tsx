"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, type CSSProperties, type ReactNode } from "react";
import { audioLevel, type AudioLevelReader, type AudioLevelSource } from "../lib/audio-level";
import { cn } from "../lib/cn";
import { createOrb, type OrbEngine, type OrbPaint, type OrbReading } from "./orb-engine";
import type { OrbState } from "./orb-moves";

export type AgentOrbLevel = AudioLevelSource | (() => number);

export interface AgentOrbProps {
    /** What the agent is doing. A change is a soft passing over, never a cut. */
    state: OrbState;
    /**
     * The voice, while `hearing` or `speaking`: a function asked in every frame for how loud it is (0 to 1), or something
     * to listen to: a `MediaStream`, a playing `<audio>`, an `AnalyserNode`. Give both sides with `{ hearing, speaking }`.
     */
    level?: AgentOrbLevel | { hearing?: AgentOrbLevel | null; speaking?: AgentOrbLevel | null } | null;
    /** Whose orb it is, such as a model's id: the same name has the same figures everywhere, another has others. */
    seed?: OrbReading["seed"];
    /** Width and height: px, or any CSS length. Small ones have fewer squares. @defaultValue 200 */
    size?: number | string;
    /**
     * `prism` lets a little colour through (`--orb-1` to `--orb-8`), `ink` is the ink of the text, `brand` the brand's.
     * Or CSS colours of your own, from the lower left to the upper right. @defaultValue "prism"
     */
    tone?: "prism" | "ink" | "brand" | readonly string[];
    /** Work done, 0 to 1: with `state="working"` the orb fills up to it. */
    progress?: number;
    /** Keeps to one move: a name of `orbMoves`, or your own function. */
    move?: OrbReading["move"];
    /** Other moves for some states, taken in turn: names and functions of your own. */
    moves?: OrbReading["moves"];
    /** Seconds a move is kept before the next. @defaultValue 7 */
    hold?: number;
    /** How many squares across, 5 to 81, when something is drawn for a grid. Left out, by the size. */
    across?: number;
    /** Every square is yours: asked in each frame for its light (0 to 1) or `{ light, color }`; `undefined` leaves it as it is. */
    paint?: OrbPaint;
    /** The figures lean towards the pointer. @defaultValue true */
    aware?: boolean;
    /** Makes it a button: to interrupt, to try again, to begin. */
    onPress?: () => void;
    /** What it is to a screen reader. @defaultValue the state in words */
    label?: string;
    /** The words of the states. */
    labels?: Partial<Record<OrbState, string>>;
    disabled?: boolean;
    className?: string;
    style?: CSSProperties;
    /** Over the middle of the orb. */
    children?: ReactNode;
}

/** What a ref to an `AgentOrb` can do: play a moment, and read, light or colour every square. */
export type AgentOrbHandle = Omit<OrbEngine, "stop">;

export const ORB_LABELS: Record<OrbState, string> = {
    connecting: "Connecting", idle: "Ready", listening: "Listening", hearing: "Hearing you", thinking: "Thinking", searching: "Searching", working: "Working",
    speaking: "Speaking", asking: "Waiting for you", muted: "Muted", offline: "Reconnecting", error: "Not connected", ended: "Ended",
};

const PRISM = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `--orb-${n}`);
const both = (level: NonNullable<AgentOrbProps["level"]>): level is { hearing?: AgentOrbLevel | null; speaking?: AgentOrbLevel | null } => typeof level === "object" && ("hearing" in level || "speaking" in level);

/** Reads a level, listening only while it is wanted. */
function useLevel(level: AgentOrbLevel | null | undefined, wanted: boolean) {
    const read = useRef<() => number>(() => 0);
    const source = typeof level === "function" ? null : level;
    if (typeof level === "function") read.current = level;
    useEffect(() => {
        if (!source || !wanted) return;
        const reader: AudioLevelReader = audioLevel(source);
        read.current = reader.read;
        return () => { read.current = () => 0; reader.stop(); };
    }, [source, wanted]);
    return read;
}

/**
 * The agent itself, where there is no text to look at: a round of small squares over which light moves. It is flat, has no
 * face and does not repeat itself. Each state has several moves and takes them in turn; its figures grow as a crystal's
 * do, differently for each `seed`; a voice runs over it as waves.
 */
export const AgentOrb = forwardRef<AgentOrbHandle, AgentOrbProps>(function AgentOrb(
    { state, level, seed, size = 200, tone = "prism", progress, move, moves, hold, across, paint, aware, onPress, label, labels, disabled, className, style, children },
    ref,
) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const engine = useRef<OrbEngine | null>(null);
    const sides = level && both(level) ? level : { hearing: level as AgentOrbLevel | null | undefined, speaking: level as AgentOrbLevel | null | undefined };
    const hearing = useLevel(sides.hearing, state === "hearing");
    const speaking = useLevel(sides.speaking, state === "speaking");
    const prism = useRef<{ colors: string[]; at: number }>({ colors: [], at: -Infinity });

    const latest = useRef<Omit<OrbReading, "level" | "colors"> & { tone: AgentOrbProps["tone"] }>({ state, tone });
    latest.current = { state, seed, progress, move, moves, hold, across, paint, aware, tone };

    // what is asked of the orb before it is there is kept until it is
    const early = useRef<((orb: OrbEngine) => void)[]>([]);
    useEffect(() => {
        const node = canvas.current!;
        const orb = createOrb(node, () => {
            const { tone: now, ...reading } = latest.current;
            let colors: readonly string[] | undefined = typeof now === "object" ? now : undefined;
            if (now === "prism") {
                const time = performance.now();
                // the theme may have changed: looked up a few times a second, not in every frame
                if (time - prism.current.at > 250) {
                    const css = getComputedStyle(node);
                    prism.current = { at: time, colors: PRISM.map((name) => css.getPropertyValue(name).trim()).filter(Boolean) };
                }
                colors = prism.current.colors;
            }
            return { ...reading, colors, level: reading.state === "hearing" ? hearing.current() : reading.state === "speaking" ? speaking.current() : 0 };
        });
        engine.current = orb;
        early.current.splice(0).forEach((ask) => ask(orb));
        return () => { engine.current = null; orb.stop(); };
    }, [hearing, speaking]);

    useImperativeHandle(ref, () => {
        const later = (ask: (orb: OrbEngine) => void) => { if (engine.current) ask(engine.current); else early.current.push(ask); };
        const layer = (ask: (orb: OrbEngine) => () => void) => { let away: (() => void) | undefined; let gone = false; later((orb) => { if (!gone) away = ask(orb); }); return () => { gone = true; away?.(); }; };
        return {
            grid: () => engine.current?.grid() ?? { across: 0, cells: [] },
            cellAt: (column, row) => engine.current?.cellAt(column, row),
            cellFrom: (x, y) => engine.current?.cellFrom(x, y),
            lights: () => engine.current?.lights() ?? new Float32Array(),
            set: (column, row, pixel) => later((orb) => orb.set(column, row, pixel)),
            paint: (draw) => layer((orb) => orb.paint(draw)),
            show: (picture, options) => layer((orb) => orb.show(picture, options)),
            clear: () => later((orb) => orb.clear()),
            moment: (name) => later((orb) => orb.moment(name)),
            move: () => engine.current?.move(),
        };
    }, []);

    const name = label ?? labels?.[state] ?? ORB_LABELS[state];
    const shared = {
        "data-yunui": "agent-orb",
        "data-state": state,
        style: { width: size, height: size, ...style },
        className: cn("yunui-orb relative block shrink-0 rounded-full", tone === "brand" ? "text-(--brand-ink)" : "text-foreground", className),
    };
    const inside = (
        <>
            <canvas ref={canvas} aria-hidden="true" className="block size-full" />
            {children != null && <span className="absolute inset-0 flex items-center justify-center">{children}</span>}
        </>
    );
    return onPress ? (
        <button type="button" aria-label={name} disabled={disabled} onClick={onPress} {...shared} className={cn(shared.className, "cursor-pointer touch-manipulation focus-ring transition-transform duration-(--dur-fast) active:scale-[0.985] disabled:cursor-default disabled:opacity-50 motion-reduce:transition-none")}>{inside}</button>
    ) : (
        <span role="img" aria-label={name} {...shared}>{inside}</span>
    );
});
