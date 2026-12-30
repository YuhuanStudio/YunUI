import { onScreen, reducedMotion, ticker } from "../live/ticker";
import { bell, clamp, grain, smooth, type OrbCell, type OrbFrame } from "./orb-field";
import { picturePixels } from "./orb-picture";
import { orbMoments, orbMoves, orbStates, type OrbMoment, type OrbMove, type OrbMoveName, type OrbState } from "./orb-moves";

/** What the orb is told in every frame. */
export interface OrbReading {
    state: OrbState;
    /** How loud the voice is now, 0 to 1. Asked for while somebody speaks (`hearing`, `speaking`). */
    level?: number;
    /** Whose orb it is: a number, or a name such as a model's id. @defaultValue 1 */
    seed?: number | string;
    /** Work done, 0 to 1. Drawn by the move `fill`, which `working` then keeps to. */
    progress?: number;
    /** One move and no other: a name, or your own. */
    move?: OrbMoveName | OrbMove;
    /** Other moves for some states, names and your own, taken in turn. */
    moves?: Partial<Record<OrbState, readonly (OrbMoveName | OrbMove)[]>>;
    /** Seconds a move is kept before the next. @defaultValue 7 */
    hold?: number;
    /** CSS colours the light runs through from the lower left to the upper right. Left out: the element's `color`. */
    colors?: readonly string[];
    /** How many squares across, for a picture made for a grid. Left out, by the size. An odd number, 5 to 81. */
    across?: number;
    /** Drawn over the move, square by square: as `paint` of the engine. */
    paint?: OrbPaint;
    /** Whether it notices the pointer. @defaultValue true */
    aware?: boolean;
}

/** What one square is given: how lit it is (0 to 1), or that and a CSS colour. */
export type OrbPixel = number | { light: number; color?: string };
/** Asked for every square in every frame. `undefined` leaves the square to the orb's own move, which is in `under`. */
export type OrbPaint = (cell: OrbCell, frame: OrbFrame, under: number) => OrbPixel | undefined;
/** Rows of text, one sign a square (a space or "." is dark, "1" to "9" tenths of light, anything else full), or anything a canvas can draw. */
export type OrbPicture = readonly string[] | CanvasImageSource | ImageData;

export interface OrbShowOptions {
    /** Seconds it stays. Left out, until `clear`. */
    seconds?: number;
    /** With the picture's own colours instead of light alone. @defaultValue false */
    color?: boolean;
    /** Asked again in every frame, for a video or a canvas that moves. @defaultValue false */
    live?: boolean;
    /** Share of the orb it takes, 0 to 1. @defaultValue 0.7 */
    scale?: number;
    /** How much of the move is still seen behind it, 0 to 1. @defaultValue 0.25 */
    under?: number;
}

export interface OrbEngine {
    /** The squares: how many across, and each with its place. The same objects from frame to frame until the size changes. */
    grid: () => { across: number; cells: readonly Readonly<OrbCell>[] };
    /** The square at a column and row, or under a point of the window. */
    cellAt: (column: number, row: number) => Readonly<OrbCell> | undefined;
    cellFrom: (clientX: number, clientY: number) => Readonly<OrbCell> | undefined;
    /** How lit each square of `grid().cells` was in the last frame. */
    lights: () => Float32Array;
    /** Holds one square at a light or a colour; `null` gives it back. */
    set: (column: number, row: number, pixel: OrbPixel | null) => void;
    /** Draws over the move, square by square, until the returned function is called. */
    paint: (paint: OrbPaint) => () => void;
    /** Puts a picture on the squares. It comes and goes softly. Returns how to take it away. */
    show: (picture: OrbPicture, options?: OrbShowOptions) => () => void;
    /** Takes away everything given with `set`, `paint` and `show`. */
    clear: () => void;
    /** Plays something that happens once. */
    moment: (name: OrbMoment) => void;
    /** The move most seen now; `undefined` for one of your own. */
    move: () => OrbMoveName | undefined;
    stop: () => void;
}

const VOICED = new Set<OrbState>(["hearing", "speaking"]);
/** The light comes to the middle for these: they face whoever speaks. */
const FACING = new Set<OrbMove>([orbMoves.gather, orbMoves.lean, orbMoves.sides]);
const HISTORY = 96;
const ALPHAS = 40;

/** How many squares across, for a width in px: enough to be fine, few enough to stay squares. */
export const orbAcross = (px: number) => Math.max(9, Math.round(px / (3.1 + px * 0.0155)) | 1);

/** A number for a name: the same name has the same orb everywhere. */
export function orbSeed(seed: number | string = 1): number {
    if (typeof seed === "number") return seed;
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i += 1) hash = Math.imul(hash ^ seed.charCodeAt(i), 16777619);
    return 1 + ((hash >>> 0) % 9973) / 101;
}

type Square = OrbCell & { edge: number };

function squares(across: number): Square[] {
    const middle = (across - 1) / 2;
    const unit = middle + 0.35;
    const out: Square[] = [];
    for (let i = 0; i < across; i += 1) {
        for (let j = 0; j < across; j += 1) {
            const x = (i - middle) / unit;
            const y = (j - middle) / unit;
            const d = Math.hypot(x, y);
            // the circle is round because squares grow small as they near its edge
            if (d <= 1.02) out.push({ column: i, row: j, x, y, d, angle: Math.atan2(y, x), grain: grain(i, j), light: 0, far: 0, edge: smooth((1.02 - d) * middle * 0.36) });
        }
    }
    return out;
}

/**
 * Draws an orb on a square canvas until it is stopped, asking `read` in every frame. `AgentOrb` is this in React; use it
 * alone where there is none. It rests while the canvas is out of sight or the page hidden.
 */
export function createOrb(canvas: HTMLCanvasElement, read: () => OrbReading): OrbEngine {
    const context = canvas.getContext("2d");
    if (!context) {
        const none = () => () => {};
        return { grid: () => ({ across: 0, cells: [] }), cellAt: () => undefined, cellFrom: () => undefined, lights: () => new Float32Array(), set: () => {}, paint: none, show: none, clear: () => {}, moment: () => {}, move: () => undefined, stop: () => {} };
    }
    const c = context;
    const shown = new Map<OrbMove, number>();
    const voice = new Float32Array(HISTORY);
    const playing: { name: OrbMoment; at: number }[] = [];
    const frame: OrbFrame = {
        // no two start alike, and none at the start of its figures
        t: 20 + Math.random() * 60, since: 0, seed: 1, order: 6, progress: undefined, near: { x: 0, y: 0, by: 0 }, alarm: false, waves: new Map(),
        ago: (steps) => { const at = clamp(steps, 0, HISTORY - 2); const i = Math.floor(at); return voice[i]! + (voice[i + 1]! - voice[i]!) * (at - i); },
    };
    const held = new Map<string, OrbPixel>();
    // a layer comes and goes softly: `by` is how much of it is there
    const layers: { paint: OrbPaint; by: number; leaving: boolean; until: number }[] = [];
    const add = (paint: OrbPaint, seconds = Infinity) => { const layer = { paint, by: 0, leaving: false, until: seconds }; layers.push(layer); return () => { layer.leaving = true; }; };
    let lights = new Float32Array();
    let cells: Square[] = [];
    let across = 0;
    let state: OrbState | undefined;
    let turn = 0;
    let stay = 0;
    let level = 0;
    let owed = 0;
    let last = 0;
    let ink = "";
    let alarm = "";
    let looked = 0;
    let aware = true;
    let pointer = false;
    const aim = { x: 0, y: 0 };

    const draw = (now: number) => {
        if (typeof document !== "undefined" && document.hidden) { last = now; return; }
        const still = reducedMotion();
        // brightness alone does not need sixty frames
        if (still && now - last < 80) return;
        const dt = Math.min(0.1, last ? (now - last) / 1000 : 0.016);
        last = now;
        const width = canvas.clientWidth;
        const ratio = Math.min(2, window.devicePixelRatio || 1);
        const px = Math.round(width * ratio);
        if (!px) return;
        if (canvas.width !== px || canvas.height !== px) canvas.width = canvas.height = px;
        const reading = read();
        aware = reading.aware !== false;
        if (!still) frame.t += dt;

        const n = reading.across === undefined ? orbAcross(width) : clamp(Math.round(reading.across), 5, 81) | 1;
        if (n !== across) { across = n; cells = squares(n); lights = new Float32Array(cells.length); }

        /* ---- which move ---- */
        const own = reading.moves?.[reading.state] ?? orbStates[reading.state];
        if (reading.state !== state) {
            state = reading.state;
            frame.since = 0;
            stay = 0;
            turn = Math.floor(Math.random() * own.length);
        }
        frame.since += dt;
        stay += dt;
        // another way of doing the same once this one was seen; while a voice runs, only in a pause of it
        if (stay > (reading.hold ?? 7) && (!VOICED.has(state) || level < 0.08)) { turn += 1; stay = 0; }
        const wanted = reading.move ?? (state === "working" && reading.progress !== undefined && !reading.moves?.working ? "fill" : own[turn % Math.max(1, own.length)] ?? "drift");
        const move = typeof wanted === "function" ? wanted : orbMoves[wanted] ?? orbMoves.drift;
        if (!shown.size) shown.set(move, 1);
        else if (!shown.has(move)) shown.set(move, 0);
        const ease = 1 - Math.exp(-dt * (frame.since < 1.2 ? 6 : 2.2));
        let sum = 0;
        let facing = 0;
        for (const [each, weight] of shown) {
            const next = weight + ((each === move ? 1 : 0) - weight) * ease;
            if (each !== move && next < 0.004) { shown.delete(each); continue; }
            shown.set(each, next);
            sum += next;
            if (FACING.has(each)) facing += next;
        }

        /* ---- the voice: up at once, down slowly, and remembered ---- */
        const heard = VOICED.has(state) ? clamp(reading.level ?? 0) : 0;
        level += (heard - level) * (1 - Math.exp(-dt * (heard > level ? 26 : 9)));
        for (owed += dt * 60; owed >= 1; owed -= 1) { voice.copyWithin(1, 0); voice[0] = still ? level * 0.5 : level; }

        /* ---- the light and whoever is near ---- */
        const round = frame.t * 0.32 - 1;
        const lx = Math.cos(round) * 0.5 * (1 - 0.55 * facing);
        const ly = Math.sin(round * 0.83 + 0.6) * 0.42 * (1 - 0.55 * facing) - 0.06;
        const { near } = frame;
        const come = 1 - Math.exp(-dt * 7);
        near.by += ((pointer && aware && !still ? 1 : 0) - near.by) * (1 - Math.exp(-dt * 5));
        near.x += (aim.x - near.x) * come;
        near.y += (aim.y - near.y) * come;

        frame.waves.clear();
        frame.progress = reading.progress === undefined ? undefined : clamp(reading.progress);
        frame.seed = orbSeed(reading.seed);
        frame.order = 5 + (Math.floor(frame.seed * 1.31) % 5);
        for (let i = playing.length - 1; i >= 0; i -= 1) { playing[i]!.at += dt; if (playing[i]!.at > orbMoments[playing[i]!.name][0]) playing.splice(i, 1); }

        // a style is read a few times a second: a theme can change under the canvas without a word to it
        if (now - looked > 250) { looked = now; const style = getComputedStyle(canvas); ink = style.color; alarm = style.getPropertyValue("--error").trim() || ink; }
        const colors = reading.colors?.length ? reading.colors : undefined;
        for (let i = layers.length - 1; i >= 0; i -= 1) {
            const layer = layers[i]!;
            layer.until -= dt;
            if (layer.until <= 0) layer.leaving = true;
            layer.by = clamp(layer.by + (layer.leaving ? -dt : dt) * 3.2);
            if (layer.leaving && layer.by === 0) layers.splice(i, 1);
        }
        // colours of single squares, numbered as they come
        const palette: string[] = [ink, alarm, ...(colors ?? [])];
        const numbered = new Map<string, number>();
        const numberOf = (color: string) => { let at = numbered.get(color); if (at === undefined) { at = palette.push(color) - 1; numbered.set(color, at); } return at; };

        /* ---- the squares, gathered by colour and strength so that each kind is one fill ---- */
        const radius = width / 2;
        const unit = radius * 0.985;
        const gap = unit / ((n - 1) / 2 + 0.35);
        const kinds = new Map<number, number[]>();
        for (let index = 0; index < cells.length; index += 1) {
            const cell = cells[index]!;
            const off = Math.hypot(cell.x - lx, cell.y - ly);
            cell.far = Math.min(1, off / 1.6);
            cell.light = Math.exp(-off * off * 1.6);
            frame.alarm = false;
            let light = 0;
            for (const [each, weight] of shown) light += (weight / sum) * each(cell, frame);
            const red = frame.alarm;
            if (near.by > 0.01) light += 0.24 * near.by * bell(Math.hypot(cell.x - near.x, cell.y - near.y), 0.333);
            let once = 0;
            for (const { name, at } of playing) once += orbMoments[name][1](cell, at, frame);
            light = clamp(light * (1 - 0.35 * Math.min(1, once)) + once);
            let color: string | undefined;
            const over = (pixel: OrbPixel | undefined, by: number) => {
                if (pixel === undefined) return;
                const given = typeof pixel === "number" ? { light: pixel, color: undefined } : pixel;
                light += (clamp(given.light) - light) * by;
                if (by > 0.5) color = given.color;
            };
            if (reading.paint) over(reading.paint(cell, frame, light), 1);
            for (const layer of layers) over(layer.paint(cell, frame, light), smooth(layer.by));
            if (held.size) over(held.get(`${cell.column} ${cell.row}`), 1);
            lights[index] = light;
            const side = gap * (0.2 + 0.58 * Math.sqrt(light)) * cell.edge;
            if (light < 0.006 || side < 0.3) continue;
            const strength = Math.max(1, Math.round(clamp(0.07 + 1.02 * light ** 0.86) * ALPHAS));
            const colour = color ? numberOf(color) : red ? 1 : colors ? 2 + Math.min(colors.length - 1, Math.floor(clamp(0.5 + 0.42 * (cell.x * 0.8 - cell.y * 0.6)) * colors.length)) : 0;
            const kind = colour * (ALPHAS + 1) + strength;
            const list = kinds.get(kind);
            const at = [cell.x * unit - side / 2, cell.y * unit - side / 2, side] as const;
            if (list) list.push(...at);
            else kinds.set(kind, [...at]);
        }
        c.setTransform(ratio, 0, 0, ratio, 0, 0);
        c.clearRect(0, 0, width, width);
        c.translate(radius, radius);
        for (const [kind, list] of kinds) {
            const colour = Math.floor(kind / (ALPHAS + 1));
            c.globalAlpha = (kind % (ALPHAS + 1)) / ALPHAS;
            c.fillStyle = palette[colour]!;
            c.beginPath();
            for (let i = 0; i < list.length; i += 3) {
                const side = list[i + 2]!;
                // under three pixels a corner cannot be seen, and costs
                if (side * ratio > 3.4 && c.roundRect) c.roundRect(list[i]!, list[i + 1]!, side, side, side * 0.3);
                else c.rect(list[i]!, list[i + 1]!, side, side);
            }
            c.fill();
        }
    };

    const place = (event: PointerEvent) => {
        const box = canvas.getBoundingClientRect();
        if (!box.width) return;
        aim.x = ((event.clientX - box.left) / box.width) * 2 - 1;
        aim.y = ((event.clientY - box.top) / box.height) * 2 - 1;
        pointer = true;
    };
    const leave = () => { pointer = false; };
    canvas.addEventListener("pointermove", place, { passive: true });
    canvas.addEventListener("pointerdown", place, { passive: true });
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointercancel", leave);

    let unsubscribe: (() => void) | undefined;
    const seen = (visible: boolean) => {
        unsubscribe?.();
        last = 0;
        unsubscribe = visible ? ticker.subscribe(draw) : undefined;
    };
    // where nothing can say whether it is in sight (an old web view), it is taken to be
    if (typeof IntersectionObserver === "undefined") seen(true);
    const unwatch = onScreen(canvas, seen);
    const cellAt = (column: number, row: number) => cells.find((cell) => cell.column === column && cell.row === row);
    return {
        grid: () => ({ across, cells }),
        cellAt,
        cellFrom: (clientX, clientY) => {
            const box = canvas.getBoundingClientRect();
            if (!box.width || !across) return undefined;
            const gap = (box.width * 0.985) / 2 / ((across - 1) / 2 + 0.35);
            const from = (at: number, start: number, size: number) => Math.round((at - start - size / 2) / gap + (across - 1) / 2);
            return cellAt(from(clientX, box.left, box.width), from(clientY, box.top, box.height));
        },
        lights: () => lights,
        set: (column, row, pixel) => { if (pixel === null) held.delete(`${column} ${row}`); else held.set(`${column} ${row}`, pixel); },
        paint: (paint) => add(paint),
        show: (picture, { seconds, color = false, live = false, scale = 0.7, under = 0.25 } = {}) => {
            const read = picturePixels(picture, color, scale);
            let seen: ReturnType<typeof read> | undefined;
            let at = -1;
            return add((cell, now, below) => {
                // one reading of the picture for all squares of a frame
                if (!seen || seen.across !== across || (live && at !== now.since)) { seen = read(across); at = now.since; }
                const pixel = seen.at(cell.column, cell.row);
                return pixel === undefined || (typeof pixel === "number" ? pixel : pixel.light) < 0.02 ? below * under : pixel;
            }, seconds);
        },
        clear: () => { held.clear(); layers.forEach((layer) => { layer.leaving = true; }); },
        moment: (name) => { if (orbMoments[name]) playing.push({ name, at: 0 }); },
        move: () => {
            let most: OrbMove | undefined;
            for (const [each, weight] of shown) if (!most || weight > shown.get(most)!) most = each;
            return (Object.keys(orbMoves) as OrbMoveName[]).find((name) => orbMoves[name] === most);
        },
        stop: () => {
            unwatch();
            unsubscribe?.();
            canvas.removeEventListener("pointermove", place);
            canvas.removeEventListener("pointerdown", place);
            canvas.removeEventListener("pointerleave", leave);
            canvas.removeEventListener("pointercancel", leave);
        },
    };
}
