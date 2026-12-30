import { bell, clamp, crystal, fract, lit, ridge, smooth, TAU, water, weather, type OrbCell, type OrbFrame } from "./orb-field";

/** How lit a square is, 0 to 1. Called for every square of every frame, so it should only calculate. */
export type OrbMove = (cell: OrbCell, frame: OrbFrame) => number;

/** The one soft light, as most of the plain moves have it under them. */
const day = (cell: OrbCell) => 0.05 + 0.5 * cell.light;

/** Dark in the middle. A bright middle with a ring round it is an eye, and this has none. */
const open = (cell: OrbCell) => smooth(cell.d * 3 - 0.35);

/** A square on the thin ring that is left when the light is not there, `away` radians from its lowest right. */
const limb = (cell: OrbCell) => ({ on: bell(cell.d - 0.74, 0.1), away: Math.abs(fract((cell.angle - 0.7) / TAU + 0.5) - 0.5) * TAU });

/**
 * The orb's own moves, by name. A state has several and takes them in turn, so nothing loops for long. Give your own
 * through `moves` of `AgentOrb`, made of the same functions.
 */
export const orbMoves = {
    // ---- light ----
    /** The light walks round. */
    drift: (cell, { t }) => day(cell) * (1 + 0.06 * Math.sin(t * 1.3)),
    breath: (cell, { t }) => 0.05 + 0.5 * bell(cell.d, 0.46 + 0.12 * Math.sin(t * 0.95)),
    mist: (cell, { t }) => day(cell) * 0.55 + 0.42 * clamp(0.5 + 0.24 * weather(cell.x * 1.25, cell.y * 1.25, t * 0.8)) ** 2.4,
    tide: (cell, { t }) => {
        const under = cell.y - 0.22 * Math.sin(t * 0.45) - 0.07 * Math.sin(cell.x * 3.6 + t * 1.2) - 0.045 * Math.sin(cell.x * 6.5 - t * 0.85);
        return 0.05 + 0.34 * smooth(under * 4) + 0.34 * bell(under, 0.075);
    },
    aurora: (cell, { t }) => 0.05 + 0.46 * Math.max(0, Math.sin(cell.y * 6.2 + 0.9 * Math.sin(cell.x * 2.3 + t * 0.5) + t * 0.55)) ** 2.2,
    water: (cell, { t }) => 0.05 + 0.74 * water(cell, t * 1.15, 1.25),

    // ---- crystal ----
    /** Pattern within pattern: a slow, wide order lets a finer one show here and there. */
    deep: (cell, frame) => 0.045 + 0.95 * lit(crystal(cell, frame, 6, 0.24, { loose: 0.12 }), 1.5) * lit(crystal(cell, frame, 12.5, 0.34, { turn: 0.4 }), 2.4) + 0.08 * cell.light,
    lattice: (cell, frame) => 0.045 + 0.92 * lit(crystal(cell, frame, 11.5 + 2 * Math.sin(frame.t * 0.16), 0.5), 3) * (1 - 0.35 * cell.d),
    /** From one simple wave to a figure of many, and back: something folded being opened. */
    unfold: (cell, frame) => {
        const wide = 0.5 - 0.5 * Math.cos(frame.t * 0.36);
        return 0.045 + 0.9 * lit(crystal(cell, frame, 4 + 11.5 * wide * wide, 0.3, { turn: wide * 0.9 }), 2 + 1.4 * wide) * (1 - 0.35 * cell.d);
    },
    /** Only the edges of the figure. */
    facets: (cell, frame) => {
        const value = crystal(cell, frame, 9 + 1.6 * Math.sin(frame.t * 0.2), 0.4, { fine: 0.18 });
        return 0.045 + 0.62 * ridge(value - 0.25, 0.13) * (1 - 0.3 * cell.d) + 0.18 * lit(value, 3);
    },
    /** It grows from the middle, stands, and melts. */
    crystal: (cell, frame) => {
        const age = fract(frame.t * 0.13) * 1.5;
        const grown = smooth((age * 1.35 - cell.d - 0.16 * crystal(cell, frame, 3.4, 0.1)) * 3.2);
        return 0.045 + (0.86 * lit(crystal(cell, frame, 12, 0.3), 2.8) + 1.44 * grown * (1 - grown)) * grown * (1 - smooth((age - 1.15) * 3.4));
    },

    // ---- a voice coming in: from the rim to the middle ----
    sense: (cell, frame) => 0.05 + 0.22 * cell.light + (0.12 + 0.85 * frame.ago((1 - cell.d) * 24 + 1)) * lit(crystal(cell, frame, 10, 0.5, { phase: 0.9 * Math.sin(frame.t * 1.5) }), 2.2) * (0.5 + 0.5 * cell.d),
    gather: (cell, { ago }) => day(cell) * 0.6 + 0.66 * ago((1 - cell.d) * 26 + 1) ** 1.35 * (0.4 + 0.6 * cell.d),
    lean: (cell, { ago }) => 0.06 + 0.72 * bell(cell.d, 0.22 + 0.62 * ago(cell.d * 9)) * (0.45 + 0.55 * ago(2)),
    sides: (cell, { ago }) => day(cell) * 0.45 + 0.7 * ago((1 - Math.abs(cell.x)) * 24 + 1) ** 1.3 * (0.35 + 0.65 * Math.abs(cell.x)),

    // ---- a voice going out ----
    resonance: (cell, frame) => {
        const voice = frame.ago(cell.d * 24);
        return 0.05 + 0.24 * cell.light + (0.1 + 0.98 * voice) * lit(crystal(cell, frame, 10 + 2.6 * frame.ago(5), 0.9), 2.4 - 0.8 * voice) * (1 - 0.35 * cell.d);
    },
    chorus: (cell, frame) => {
        const voice = frame.ago(cell.d * 24);
        return 0.05 + 0.2 * cell.light + (0.14 + 0.86 * voice) * ridge(crystal(cell, frame, 8.6 + 1.8 * frame.ago(6), 1, { fine: 0.2 }) - 0.2, 0.1 + 0.16 * voice) * (1 - 0.3 * cell.d);
    },
    /** From where the light is, over everything. */
    spread: (cell, { ago }) => day(cell) * 0.6 + 0.62 * ago(cell.far * 46) ** 1.35 * (1 - 0.6 * cell.far),
    bloom: (cell, { ago }) => day(cell) * 0.4 + 0.74 * ago(cell.d * 26) ** 1.3 * (1 - 0.45 * cell.d),
    rise: (cell, { ago }) => { const up = (1 - cell.y) / 2; return day(cell) * 0.45 + 0.68 * ago(up * 40) ** 1.3 * (1 - 0.45 * up); },
    ripple: (cell, { ago }) => {
        const a = Math.hypot(cell.x - 0.55, cell.y + 0.25);
        const b = Math.hypot(cell.x + 0.55, cell.y - 0.25);
        return day(cell) * 0.4 + 0.44 * (ago(a * 26) * (1 - 0.45 * a) + ago(b * 26 + 6) * Math.max(0, 1 - 0.45 * b));
    },
    voiceprint: (cell, { ago, t }) => { const voice = ago(cell.d * 22); return day(cell) * (0.5 - 0.15 * voice) + (0.1 + 0.95 * voice) * water(cell, t * 1.5, 1.3); },

    // ---- something under way ----
    coil: (cell, { t }) => 0.06 + 0.52 * (0.5 + 0.5 * Math.cos(cell.angle * 2 + cell.d * 7.5 - t * 1.7)) ** 3 * smooth(cell.d * 2.6) * (1 - 0.35 * cell.d),
    rings: (cell, { t }) => 0.06 + 0.5 * (0.5 + 0.5 * Math.cos(cell.d * 11 - t * 1.5 + 0.8 * Math.sin(cell.angle * 2 + t * 0.5))) ** 3 * (1 - 0.45 * cell.d) * open(cell),
    arc: (cell, { t }) => { const off = cell.x * Math.cos(t * 0.5) + cell.y * Math.sin(t * 0.5) - 0.34 * Math.sin(t * 0.37); return 0.06 + 0.6 * bell(off, 0.2) + 0.12 * bell(off + 0.62, 0.3); },
    pair: (cell, { t }) => {
        let light = 0.06;
        for (const half of [0, 0.5]) { const behind = fract(cell.angle / TAU - t * 0.22 - half); light += 0.78 * bell(cell.d - 0.56, 0.15) * behind ** 5 * smooth((1 - behind) * 14); }
        return light;
    },
    beam: (cell, { t }) => { const behind = fract(cell.angle / TAU - t * 0.26); return 0.06 + 0.6 * behind ** 4.5 * smooth((1 - behind) * 22) * smooth(cell.d * 5) + 0.22 * bell(cell.d, 0.15); },
    scan: (cell, { t }) => {
        const down = Math.floor(t * 0.42) % 2 ? -1 : 1;
        const past = smooth(fract(t * 0.42)) * 2.5 - 1.25 - cell.y * down;
        return 0.05 + 0.75 * (past < 0 ? bell(past, 0.05) : Math.exp(-past * 4.2));
    },
    current: (cell, { t }) => 0.05 + 0.56 * (0.5 + 0.5 * Math.sin(cell.y * 9.4 + 1.5 * weather(cell.x * 0.9, cell.y * 0.9, t * 0.6) - t * 2.2)) ** 3.2,
    moons: (cell, { t }) => {
        let light = 0.06;
        for (let k = 0; k < 3; k += 1) {
            const r = 0.34 + k * 0.22;
            const a = t * (1.15 - k * 0.3) + k * 2.1;
            light += 0.66 * bell(Math.hypot(cell.x - r * Math.cos(a), cell.y - r * Math.sin(a)), 0.12) + 0.07 * bell(cell.d - r, 0.05);
        }
        return light;
    },
    /** Filled from below as far as `progress`; without one it fills again and again. */
    fill: (cell, { t, progress }) => {
        const under = cell.y - 1.02 + 2.04 * (progress ?? smooth(fract(t * 0.11) * 1.15)) - 0.03 * Math.sin(cell.x * 5 + t * 2);
        return 0.05 + 0.42 * smooth(under * 7) + 0.4 * bell(under, 0.06);
    },

    // ---- waiting for somebody ----
    beat: (cell, { t }) => { const at = fract(t / 2.6) * 2.6; const beat = bell(at - 0.3, 0.17) + 0.8 * bell(at - 0.72, 0.2); return 0.07 + (0.2 + 0.55 * beat) * bell(cell.d, 0.36 + 0.12 * beat); },
    beckon: (cell, { t }) => 0.07 + 0.55 * Math.max(0, Math.sin(cell.d * 8 + t * 2.4)) ** 3 * (1 - 0.6 * cell.d) * open(cell),

    // ---- coming and going ----
    form: (cell, { t }) => {
        const age = fract(t * 0.2) * 1.3;
        const there = smooth((age * 1.7 - 0.5 - 0.17 * weather(cell.x * 1.6, cell.y * 1.6, t * 0.5)) * 2.6);
        return (0.03 + (day(cell) + 0.04) * there + 1.68 * there * (1 - there)) * (1 - 0.8 * smooth((age - 1.08) * 5));
    },
    sweep: (cell, { t }) => 0.04 + 0.5 * bell(cell.x * 0.9 + cell.y * 0.35 - fract(t * 0.4) * 3.2 + 1.6, 0.3) * (0.45 + 0.55 * cell.grain),
    /** Not heard, still there: the light goes back to a quiet ring. */
    ring: (cell, { t, since }) => { const back = smooth(since * 0.75); return day(cell) * (1 - back) + back * (0.04 + 0.44 * bell(cell.d - 0.74, 0.1) * (0.72 + 0.28 * Math.cos(cell.angle + t * 0.35))); },
    /** The light has gone. A piece of the ring is left, and tries: a little further round, and falls back. */
    ember: (cell, frame) => {
        const at = fract(frame.since / 3.6);
        const trying = smooth(at * 2.6) * (1 - smooth((at - 0.45) * 3.2));
        const { on, away } = limb(cell);
        const light = on * bell(away, 0.45 + 1.3 * trying);
        frame.alarm = light > 0.12;
        return 0.045 + (0.5 + 0.4 * trying) * light;
    },
    /** Stopped: the same piece, still. */
    dusk: (cell, frame) => { const { on, away } = limb(cell); const light = on * bell(away, 0.6); frame.alarm = light > 0.12; return 0.045 + 0.6 * light * smooth(frame.since * 1.4); },
    sunset: (cell, { since }) => { const above = cell.y + 1.15 - 2.5 * smooth(since * 0.42); return (day(cell) + 0.3 * bell(above + 0.05, 0.16)) * smooth(above * 3.2 + 0.4) + 0.04 * (1 - smooth((since - 2.2) * 0.9)); },
} satisfies Record<string, OrbMove>;

export type OrbMoveName = keyof typeof orbMoves;

/** What the agent is doing. */
export type OrbState = "connecting" | "idle" | "listening" | "hearing" | "thinking" | "searching" | "working" | "speaking" | "asking" | "muted" | "offline" | "error" | "ended";

/** The moves of each state, in the order they are taken. */
export const orbStates: Readonly<Record<OrbState, readonly OrbMoveName[]>> = {
    connecting: ["form", "sweep"],
    idle: ["deep", "mist", "tide", "aurora"],
    listening: ["drift", "deep", "breath"],
    hearing: ["sense", "gather", "lean", "sides"],
    thinking: ["lattice", "unfold", "facets", "water", "coil", "rings"],
    searching: ["beam", "scan", "arc"],
    working: ["crystal", "current", "moons", "pair", "fill"],
    speaking: ["resonance", "spread", "chorus", "bloom", "voiceprint", "rise", "ripple"],
    asking: ["beat", "beckon"],
    muted: ["ring"],
    offline: ["ember"],
    error: ["dusk"],
    ended: ["sunset"],
};

/** Something that happens once, over whatever is going on. */
export type OrbMoment = "insight" | "done" | "noticed" | "interrupted" | "refused" | "arrived";

/** How long each takes in seconds, and its light by `at`, the seconds since it began. */
export const orbMoments: Readonly<Record<OrbMoment, readonly [seconds: number, light: (cell: OrbCell, at: number, frame: OrbFrame) => number]>> = {
    // the waves fall into step once: a star of the orb's own order
    insight: [2, (cell, at, { seed, order }) => {
        let star = 0;
        for (let j = 0; j < order; j += 1) { const a = seed * 1.7 + (j * TAU) / order; star += Math.cos((14 - 5 * at) * (cell.x * Math.cos(a) + cell.y * Math.sin(a))); }
        return 0.95 * Math.sin(Math.PI * clamp(at / 2) ** 0.6) * clamp(star / order) ** 1.5 * bell(cell.d, 0.3 + 0.6 * at);
    }],
    done: [1.5, (cell, at) => { const off = cell.d * 1.25 - at * 1.35; return 0.7 * bell(off, 0.2) * (1 - at * 0.55) + 0.26 * bell(off + 0.42, 0.18); }],
    noticed: [0.9, (cell, at) => 0.6 * bell(cell.d, 0.3) * Math.sin(Math.PI * clamp(at / 0.9))],
    interrupted: [0.7, (cell, at) => 0.8 * bell(cell.d - 1.05 + at * 1.7, 0.16) * (1 - at * 0.6)],
    refused: [0.9, (cell, at) => 0.55 * bell(cell.x - 0.5 * Math.sin(at * 15) * (1 - at / 0.9), 0.2)],
    arrived: [1.2, (cell, at) => 0.4 * bell(cell.y - 1.35 + at * 2.5, 0.3) * Math.sin(Math.PI * clamp(at / 1.2))],
};
