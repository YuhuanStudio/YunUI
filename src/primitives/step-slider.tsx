"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { onScreen } from "../live/ticker";

export interface StepSliderStep<T extends string = string> {
    value: T;
    /** Its name, shown at the top right while it is chosen and announced to assistive technology. */
    label: string;
}

export interface StepSliderProps<T extends string = string> {
    /** What is being set ("Effort", "Quality"): shown at the top left, and the control's accessible name. */
    label: string;
    /** The steps from least to most, at least two. The first is the resting state: an empty track. */
    steps: readonly StepSliderStep<T>[];
    value: T;
    /** Called when a step is chosen: on letting go, on a press, on a key. While dragging only the slider previews it. */
    onValueChange: (value: T) => void;
    disabled?: boolean;
    className?: string;
}

/** Half the track's height: the round knob sits inside it, so this is where the first and the last stop are. */
const INSET = 10;
const CELL = 4;
const PITCH = 5;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

/** A steady pseudo-random number from 0 to 1 for a cell. */
const noise = (x: number, y: number) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
};
const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** What moves, outside React: 60 pictures a second are written straight to the elements. */
interface Motion {
    /** where the knob is and is going, in steps, and how fast (steps a second) */
    x: number;
    to: number;
    v: number;
    dragging: boolean;
    /** how far past an end it is pulled, -1 to 1 */
    over: number;
    /** the last wave: where it started (steps), when, how strong */
    wave: { x: number; at: number; power: number } | null;
}

/**
 * The squares: over the filled part they come and go, denser and brighter by the knob and the higher it is; a move stirs
 * them; choosing a step sends a wave of them out from the knob, over the empty part too; at the last step a band of light
 * runs through.
 */
function paint(canvas: HTMLCanvasElement, m: Motion, last: number, now: number, still: boolean) {
    const ctx = canvas.getContext?.("2d");
    if (!ctx) return;
    const { clientWidth: w, clientHeight: h } = canvas;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const [cw, ch] = [Math.round(w * dpr), Math.round(h * dpr)];
    if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const strength = clamp(m.x / last, 0, 1);
    const at = (x: number) => INSET + ((w - INSET * 2) * x) / last;
    const knob = at(m.x);
    const end = strength > 0.01 ? knob + INSET : 0;
    const rows = Math.floor(h / PITCH);
    const top = (h - rows * PITCH + (PITCH - CELL)) / 2;
    const ink = getComputedStyle(canvas).color;
    const stir = Math.min(0.35, Math.abs(m.v) * 0.05);
    const age = m.wave && !still ? (now - m.wave.at) / 620 : 1;
    const front = m.wave && age < 1 ? { x: at(m.wave.x), r: (1 - (1 - age) ** 2) * w * (0.28 + 0.55 * m.wave.power), a: (1 - age) * (0.35 + 0.65 * m.wave.power) } : null;
    const band = strength > 0.99 && !still ? ((now / 2400) % 1.5) * w : -1;
    // two passes: the filled part, cut to its round end, and then the empty part the wave runs over
    for (const inside of [true, false]) {
        if (inside ? !end : !front) continue;
        ctx.save();
        ctx.beginPath();
        if (inside) ctx.roundRect?.(0, 0, end, h, h / 2);
        else ctx.rect(end, 0, w - end, h);
        ctx.clip();
        for (let c = 0; c * PITCH < w; c++) {
            const x = c * PITCH + 0.5;
            if (inside ? x >= end : x + CELL <= end) continue;
            const near = end ? clamp((x + CELL) / end, 0, 1) : 0;
            for (let r = 0; r < rows; r++) {
                const seed = noise(c, r);
                let lit = 0;
                if (inside) {
                    const flicker = 0.5 + 0.5 * Math.sin(now / (420 + 620 * noise(r, c)) + seed * 6.28);
                    lit = near * (0.35 + 0.65 * strength) - seed * 0.75 + flicker * 0.32 + stir;
                    if (band >= 0) lit += Math.max(0, 1 - Math.abs(x - band) / 26) * 0.5;
                }
                if (front) {
                    const d = Math.hypot(x - front.x, top + r * PITCH - h / 2);
                    lit += Math.max(0, 1 - Math.abs(d - front.r) / 16) * front.a * (0.45 + seed * 0.75);
                }
                if (lit <= 0.02) continue;
                ctx.globalAlpha = Math.min(inside ? 0.68 : 0.75, lit * 0.8);
                ctx.fillStyle = inside ? "#fff" : ink;
                ctx.fillRect(x, top + r * PITCH, CELL, CELL);
            }
        }
        ctx.restore();
    }
}

/**
 * A few named steps along one scale — effort, quality, detail — chosen by sliding. The setting's name and the chosen
 * step on top; below, a track that fills with the foreground ink (the brand under `data-accent-source="brand"`) and a field of small squares, livelier the higher it goes,
 * and is empty at the first step. The knob follows the pointer, is drawn to the stops, stretches with speed, gives at
 * the ends and springs into place; choosing a step sends a wave through the squares, and the last step keeps glowing.
 * Drag, press a stop, or use the arrow keys, Home and End. Under reduced motion it moves without any of this. For steps
 * with no order between them use `SegmentedSelect`; for a number, `Slider`.
 */
export function StepSlider<T extends string = string>({ label, steps, value, onValueChange, disabled, className }: StepSliderProps<T>) {
    const last = Math.max(1, steps.length - 1);
    const at = Math.max(
        0,
        steps.findIndex((s) => s.value === value),
    );
    const [preview, setPreview] = React.useState<number | null>(null);
    const [over, setOver] = React.useState<number | null>(null);
    const shown = preview ?? at;
    const from = React.useRef(shown);
    const rise = shown >= from.current;
    React.useEffect(() => {
        from.current = shown;
    }, [shown]);

    const root = React.useRef<HTMLDivElement>(null);
    const canvas = React.useRef<HTMLCanvasElement>(null);
    const m = React.useRef<Motion>({ x: at, to: at, v: 0, dragging: false, over: 0, wave: null }).current;
    const frame = React.useRef(0);
    const clock = React.useRef({ last: 0, drawn: 0, seen: true, rest: 0 as ReturnType<typeof setTimeout> | 0 }).current;

    const write = React.useCallback(() => {
        const el = root.current;
        if (!el) return;
        const speed = Math.min(1, Math.abs(m.v) / 14);
        const pull = Math.abs(m.over);
        el.style.setProperty("--p", String(clamp(m.x / last, 0, 1)));
        el.style.setProperty("--sx", String(1 + speed * 0.32 + pull * 0.12));
        el.style.setProperty("--sy", String(1 - speed * 0.16 - pull * 0.08));
        el.style.setProperty("--pull", String(m.over));
    }, [last, m]);

    const tick = React.useCallback(
        (now: number) => {
            const dt = Math.min(0.032, (now - (clock.last || now)) / 1000);
            clock.last = now;
            // a spring: stiff under the finger, a little loose when let go (it overshoots once and settles)
            const [k, c] = m.dragging ? [900, 52] : [420, 27];
            m.v += ((m.to - m.x) * k - m.v * c) * dt;
            m.x += m.v * dt;
            if (!m.dragging) m.over += -m.over * Math.min(1, dt * 14);
            const moving = m.dragging || Math.abs(m.to - m.x) > 0.001 || Math.abs(m.v) > 0.01 || Math.abs(m.over) > 0.004;
            if (!moving) {
                m.x = m.to;
                m.v = 0;
                m.over = 0;
            }
            write();
            const waving = !!m.wave && now - m.wave.at < 620;
            // at rest it is a flicker, not a film: about 20 pictures a second
            if (canvas.current && (moving || waving || now - clock.drawn > 40)) {
                clock.drawn = now;
                paint(canvas.current, m, last, now, false);
            }
            // the squares only flicker while somebody can see them
            if (moving || waving) frame.current = requestAnimationFrame(tick);
            else {
                frame.current = 0;
                clock.last = 0;
                // flickering only: woken for each picture, not on every frame of the screen
                if (m.x > 0 && clock.seen) clock.rest = setTimeout(() => { clock.rest = 0; frame.current ||= requestAnimationFrame(tick); }, 34);
            }
        },
        [clock, last, m, write],
    );
    const run = React.useCallback(() => {
        if (reduced()) {
            m.x = m.to;
            m.v = 0;
            m.over = 0;
            write();
            if (canvas.current) paint(canvas.current, m, last, 1200, true);
        } else {
            clearTimeout(clock.rest || undefined);
            clock.rest = 0;
            frame.current ||= requestAnimationFrame(tick);
        }
    }, [last, m, tick, write]);

    // the first picture is already in place; a value set from outside glides there
    React.useLayoutEffect(() => {
        if (!m.dragging) m.to = at;
        run();
    }, [at, m, run]);
    React.useEffect(
        () => () => {
            cancelAnimationFrame(frame.current);
            clearTimeout(clock.rest || undefined);
            frame.current = 0;
        },
        [clock],
    );

    React.useEffect(() => {
        if (!root.current) return;
        return onScreen(root.current, (seen) => {
            const back = seen && !clock.seen;
            clock.seen = seen;
            root.current?.toggleAttribute("data-offscreen", !seen);
            if (back) run();
        });
    }, [clock, run]);

    const wave = (i: number) => {
        m.wave = { x: i, at: typeof performance === "undefined" ? 0 : performance.now(), power: i / last };
    };
    const choose = (i: number) => {
        const next = steps[i];
        if (!next) return;
        m.to = i;
        if (i !== at) {
            wave(i);
            onValueChange(next.value);
        }
        run();
    };

    /** The pointer's place in steps, not held to the ends. */
    const place = (clientX: number) => {
        const r = root.current!.getBoundingClientRect();
        return ((clientX - r.left - INSET) / Math.max(1, r.width - INSET * 2)) * last;
    };
    const grab = React.useRef<{ id: number; near: number } | null>(null);
    const follow = (clientX: number) => {
        const raw = place(clientX);
        const held = clamp(raw, 0, last);
        const near = Math.round(held);
        // drawn to the stops: slow around them, quick between
        const off = held - near;
        m.to = near + Math.sign(off) * 0.5 * (Math.abs(off) * 2) ** 1.7;
        m.over = raw === held ? 0 : Math.sign(raw - held) * (1 - 1 / (1 + Math.abs(raw - held) * 1.2));
        const g = grab.current;
        if (g && near !== g.near) {
            g.near = near;
            wave(near);
            setPreview(near);
            // a tick in the hand, where the device has one
            navigator.vibrate?.(near === last ? 14 : 6);
        }
        run();
    };
    const drop = (commit: boolean) => {
        const g = grab.current;
        if (!g) return;
        grab.current = null;
        m.dragging = false;
        setPreview(null);
        if (commit) choose(g.near);
        else {
            m.to = at;
            run();
        }
    };

    const roll = "motion-reduce:animate-none";
    return (
        <div data-yunui="step-slider" className={cn("w-full", disabled && "opacity-50", className)}>
            <div className="mb-1 flex items-baseline justify-between gap-3 text-xs">
                <span className="min-w-0 truncate text-foreground" title={label}>{label}</span>
                <span className="overflow-hidden">
                    <span key={shown} data-rise={rise} className={cn("yunui-step-name block font-semibold", roll, shown === 0 ? "text-muted-foreground" : "yunui-step-ink")}>
                        {steps[shown]?.label}
                    </span>
                </span>
            </div>
            <div
                ref={root}
                data-dragging={preview !== null || undefined}
                data-last={shown === last || undefined}
                className={cn("yunui-step group/step relative flex h-7 touch-none select-none items-center", disabled ? "cursor-not-allowed" : "cursor-grab active:cursor-grabbing")}
                style={{ ["--p" as string]: at / last }}
                onPointerDown={(e) => {
                    if (disabled || e.button !== 0 || grab.current) return;
                    e.preventDefault();
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                    e.currentTarget.querySelector<HTMLElement>("[role=slider]")?.focus({ preventScroll: true });
                    grab.current = { id: e.pointerId, near: at };
                    m.dragging = true;
                    setOver(null);
                    setPreview(at);
                    follow(e.clientX);
                }}
                onPointerMove={(e) => {
                    if (grab.current?.id === e.pointerId) follow(e.clientX);
                    else if (!disabled && e.pointerType === "mouse") setOver(Math.round(clamp(place(e.clientX), 0, last)));
                }}
                onPointerUp={(e) => grab.current?.id === e.pointerId && drop(true)}
                onPointerCancel={(e) => grab.current?.id === e.pointerId && drop(false)}
                onLostPointerCapture={(e) => grab.current?.id === e.pointerId && drop(false)}
                onPointerLeave={() => setOver(null)}
            >
                <span aria-hidden className="yunui-step-glow absolute inset-x-0 h-5 rounded-full" />
                <span aria-hidden className="yunui-step-track absolute inset-x-0 h-5 overflow-hidden rounded-full">
                    <span className="yunui-step-fill absolute inset-y-0 left-0 rounded-full" />
                    <canvas ref={canvas} className="yunui-step-pixels absolute inset-0 size-full" />
                    {steps.map((s, i) => (
                        <span
                            key={s.value}
                            data-stop=""
                            className={cn(
                                "absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[scale,background-color] duration-(--dur-fast)",
                                i < shown ? "bg-white/60" : "bg-muted-foreground/45",
                                over === i && preview === null && i !== shown && "scale-[2]",
                            )}
                            style={{ left: `calc(${INSET}px + (100% - ${INSET * 2}px) * ${i / last})` }}
                        />
                    ))}
                </span>
                <span
                    role="slider"
                    tabIndex={disabled ? -1 : 0}
                    aria-label={label}
                    aria-orientation="horizontal"
                    aria-valuemin={0}
                    aria-valuemax={last}
                    aria-valuenow={shown}
                    aria-valuetext={steps[shown]?.label}
                    aria-disabled={disabled || undefined}
                    className="yunui-step-knob absolute hit-area size-4 rounded-full bg-white focus-ring"
                    onKeyDown={(e) => {
                        if (disabled || grab.current) return;
                        const i = { ArrowRight: at + 1, ArrowUp: at + 1, PageUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, PageDown: at - 1, Home: 0, End: last }[e.key];
                        if (i === undefined) return;
                        e.preventDefault();
                        const next = clamp(i, 0, last);
                        // nowhere further to go: it leans against the end
                        if (next === at && i !== at) m.over = Math.sign(i - at) * 0.5;
                        choose(next);
                    }}
                />
            </div>
        </div>
    );
}
