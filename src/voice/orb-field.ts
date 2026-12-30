// What the orb's pictures are made of: small functions of a place and a moment, each giving light from 0 to 1.
// It is flat. Upright squares stand in even rows on one plane, and only light moves over them.

export const TAU = Math.PI * 2;
export const clamp = (x: number, min = 0, max = 1) => Math.max(min, Math.min(max, x));
/** 0 to 1 with a soft start and end. */
export const smooth = (x: number) => { const v = clamp(x); return v * v * (3 - 2 * v); };
/** The part after the point: a clock that starts over. */
export const fract = (x: number) => x - Math.floor(x);
/** 1 at 0, falling off either side over `width`. */
export const bell = (x: number, width: number) => Math.exp(-(x * x) / (width * width));
/** 1 on a line where `x` is 0, thin. */
export const ridge = (x: number, width: number) => 1 / (1 + (x / width) ** 2);
/** The same number for the same place, any other for another. */
export const grain = (x: number, y: number) => fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);

/** One square of the orb. The circle has a radius of 1 and its middle at 0, 0; `y` grows downwards. */
export interface OrbCell {
    /** Its column and row, from 0 at the left and the top. */
    column: number;
    row: number;
    x: number;
    y: number;
    /** From the middle, 0 to 1. */
    d: number;
    /** Round the middle, in radians. */
    angle: number;
    /** A number of its own, 0 to 1. */
    grain: number;
    /** The one soft light that walks round the orb, as it falls here, 0 to 1. */
    light: number;
    /** How far that light is, 0 to 1. */
    far: number;
}

/** What is so for the whole orb in this frame. */
export interface OrbFrame {
    /** Seconds. It stands still for a reader who asked for less motion. */
    t: number;
    /** Seconds since the state changed. */
    since: number;
    /** The voice as it was `steps` sixtieths of a second ago, 0 to 1. By distance, it makes a wave: `ago(cell.d * 24)`. */
    ago: (steps: number) => number;
    /** Whose orb this is. */
    seed: number;
    /** In how many directions its figures repeat, 5 to 9. */
    order: number;
    /** What the host said is done, 0 to 1. */
    progress: number | undefined;
    /** Where the pointer is, and how much it is there. */
    near: { x: number; y: number; by: number };
    /** Set by a move for squares that take the error colour. */
    alarm: boolean;
    /** @internal */
    waves: Map<string, Float32Array>;
}

/** Slow, unrepeating weather. About -3 to 3. */
export const weather = (x: number, y: number, t: number) =>
    Math.sin(x * 2.1 + t * 0.7 + 1.6 * Math.sin(y * 1.7 - t * 0.43))
    + Math.sin(y * 2.6 - t * 0.55 + 1.4 * Math.sin(1 + t * 0.37))
    + Math.sin(1.3 + t * 0.49 + 1.5 * Math.sin(x * 1.5 - t * 0.31));

/** Light through moving water: bright, thin lines where two weathers meet. */
export const water = (cell: OrbCell, t: number, scale: number) => {
    const a = weather(cell.x * scale, cell.y * scale, t);
    const b = weather(cell.y * scale + 3.1, cell.x * scale - 1.7, t * 0.83 + 5);
    return (1 / (1 + 3.1 * Math.abs(a) + 0.34 * b * b)) ** 1.25;
};

// the mean of a wave over all directions (the Bessel function J0), looked up: every square asks for it twice a frame
const STEP = 0.05;
let means: Float32Array | undefined;
const mean = (x: number) => {
    if (!means) {
        means = new Float32Array(640);
        for (let i = 0; i < means.length; i += 1) {
            let sum = 0;
            for (let j = 0; j < 24; j += 1) sum += Math.cos(i * STEP * Math.cos(((j + 0.5) * Math.PI) / 48));
            means[i] = sum / 24;
        }
    }
    return means[Math.min(means.length - 1, Math.round(x / STEP))]!;
};

export interface CrystalOptions {
    /** Turns the figure, in radians. */
    turn?: number;
    /** Out of step, 0 (a clear figure) to 1 (none). */
    loose?: number;
    /** Added to where the waves are. */
    phase?: number;
    /** How much of the finer shell, 0 to 1. Left out, it comes and goes. */
    fine?: number;
}

/**
 * The deep of it: waves from `order` directions laid over one another, as atoms stand in a quasicrystal. There is order
 * wherever one looks and it does not come round again. About -1.5 to 1.5; `scale` is how fine, `speed` how lively.
 */
export function crystal(cell: OrbCell, frame: OrbFrame, scale: number, speed: number, { turn = 0, loose = 0, phase = 0, fine }: CrystalOptions = {}): number {
    const { t, seed, order, near } = frame;
    const key = `${speed} ${turn} ${loose}`;
    let waves = frame.waves.get(key);
    if (!waves) {
        waves = new Float32Array(order * 5);
        const spin = turn + seed * 1.7 + t * 0.05;
        for (let j = 0; j < order; j += 1) {
            const a = spin + (j * TAU) / order;
            const b = a + Math.PI / order;
            waves.set([Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), loose * (TAU * grain(j + 9, seed) + t * speed * (grain(j, seed) - 0.5) * 2)], j * 5);
        }
        frame.waves.set(key, waves);
    }
    // its middle is never quite at rest, and what comes near draws the figure towards itself
    let x = cell.x - 0.07 * Math.sin(t * 0.23 + seed);
    let y = cell.y - 0.07 * Math.cos(t * 0.19 + seed * 2);
    if (near.by > 0.01) {
        const dx = x - near.x;
        const dy = y - near.y;
        const pull = 0.42 * near.by * Math.exp(-(dx * dx + dy * dy) * 4);
        x -= dx * pull;
        y -= dy * pull;
    }
    const finer = scale * 1.32;
    const at = t * speed + seed * 3;
    const wide = at + phase;
    const small = -at * 0.7 - phase;
    let a = 0;
    let b = 0;
    for (let j = 0; j < waves.length; j += 5) {
        a += Math.cos(scale * (x * waves[j]! + y * waves[j + 1]!) + wide + waves[j + 4]!);
        b += Math.cos(finer * (x * waves[j + 2]! + y * waves[j + 3]!) + small - waves[j + 4]!);
    }
    // what is the same all the way round is taken out: it made one bright spot in the middle, which looked back at you
    const d = Math.hypot(x, y);
    a = a / order - 0.88 * Math.cos(wide) * mean(scale * d);
    b = b / order - 0.88 * Math.cos(small) * mean(finer * d);
    const mix = fine ?? 0.5 + 0.3 * Math.sin(t * 0.17 + seed);
    return (a * (1 - mix) + b * mix) * (2.5 + 0.12 * order);
}

/** Light from a `crystal` value; the higher `sharp`, the more only its peaks are lit. */
export const lit = (value: number, sharp: number) => clamp(0.46 + 0.6 * value) ** sharp;
