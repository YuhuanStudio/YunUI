import * as React from 'react';
import { CSSProperties, ReactNode } from 'react';

/** What can be listened to: a stream, an `<audio>` or `<video>` that plays, or an analyser of the host's own graph. */
type AudioLevelSource = MediaStream | HTMLMediaElement | AnalyserNode;
interface AudioLevelReader {
    /** How loud it is now, 0 to 1, on a scale where speech is about the middle. */
    read: () => number;
    stop: () => void;
}
/** Listens to a source without changing what is heard. Call `stop` when done; the source itself is the host's. */
declare function audioLevel(source: AudioLevelSource): AudioLevelReader;

declare const clamp: (x: number, min?: number, max?: number) => number;
/** 0 to 1 with a soft start and end. */
declare const smooth: (x: number) => number;
/** The part after the point: a clock that starts over. */
declare const fract: (x: number) => number;
/** 1 at 0, falling off either side over `width`. */
declare const bell: (x: number, width: number) => number;
/** 1 on a line where `x` is 0, thin. */
declare const ridge: (x: number, width: number) => number;
/** One square of the orb. The circle has a radius of 1 and its middle at 0, 0; `y` grows downwards. */
interface OrbCell {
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
interface OrbFrame {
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
    near: {
        x: number;
        y: number;
        by: number;
    };
    /** Set by a move for squares that take the error colour. */
    alarm: boolean;
    /** @internal */
    waves: Map<string, Float32Array>;
}
/** Slow, unrepeating weather. About -3 to 3. */
declare const weather: (x: number, y: number, t: number) => number;
/** Light through moving water: bright, thin lines where two weathers meet. */
declare const water: (cell: OrbCell, t: number, scale: number) => number;
interface CrystalOptions {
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
declare function crystal(cell: OrbCell, frame: OrbFrame, scale: number, speed: number, { turn, loose, phase, fine }?: CrystalOptions): number;
/** Light from a `crystal` value; the higher `sharp`, the more only its peaks are lit. */
declare const lit: (value: number, sharp: number) => number;

/** How lit a square is, 0 to 1. Called for every square of every frame, so it should only calculate. */
type OrbMove = (cell: OrbCell, frame: OrbFrame) => number;
/**
 * The orb's own moves, by name. A state has several and takes them in turn, so nothing loops for long. Give your own
 * through `moves` of `AgentOrb`, made of the same functions.
 */
declare const orbMoves: {
    /** The light walks round. */
    drift: (cell: OrbCell, { t }: OrbFrame) => number;
    breath: (cell: OrbCell, { t }: OrbFrame) => number;
    mist: (cell: OrbCell, { t }: OrbFrame) => number;
    tide: (cell: OrbCell, { t }: OrbFrame) => number;
    aurora: (cell: OrbCell, { t }: OrbFrame) => number;
    water: (cell: OrbCell, { t }: OrbFrame) => number;
    /** Pattern within pattern: a slow, wide order lets a finer one show here and there. */
    deep: (cell: OrbCell, frame: OrbFrame) => number;
    lattice: (cell: OrbCell, frame: OrbFrame) => number;
    /** From one simple wave to a figure of many, and back: something folded being opened. */
    unfold: (cell: OrbCell, frame: OrbFrame) => number;
    /** Only the edges of the figure. */
    facets: (cell: OrbCell, frame: OrbFrame) => number;
    /** It grows from the middle, stands, and melts. */
    crystal: (cell: OrbCell, frame: OrbFrame) => number;
    sense: (cell: OrbCell, frame: OrbFrame) => number;
    gather: (cell: OrbCell, { ago }: OrbFrame) => number;
    lean: (cell: OrbCell, { ago }: OrbFrame) => number;
    sides: (cell: OrbCell, { ago }: OrbFrame) => number;
    resonance: (cell: OrbCell, frame: OrbFrame) => number;
    chorus: (cell: OrbCell, frame: OrbFrame) => number;
    /** From where the light is, over everything. */
    spread: (cell: OrbCell, { ago }: OrbFrame) => number;
    bloom: (cell: OrbCell, { ago }: OrbFrame) => number;
    rise: (cell: OrbCell, { ago }: OrbFrame) => number;
    ripple: (cell: OrbCell, { ago }: OrbFrame) => number;
    voiceprint: (cell: OrbCell, { ago, t }: OrbFrame) => number;
    coil: (cell: OrbCell, { t }: OrbFrame) => number;
    rings: (cell: OrbCell, { t }: OrbFrame) => number;
    arc: (cell: OrbCell, { t }: OrbFrame) => number;
    pair: (cell: OrbCell, { t }: OrbFrame) => number;
    beam: (cell: OrbCell, { t }: OrbFrame) => number;
    scan: (cell: OrbCell, { t }: OrbFrame) => number;
    current: (cell: OrbCell, { t }: OrbFrame) => number;
    moons: (cell: OrbCell, { t }: OrbFrame) => number;
    /** Filled from below as far as `progress`; without one it fills again and again. */
    fill: (cell: OrbCell, { t, progress }: OrbFrame) => number;
    beat: (cell: OrbCell, { t }: OrbFrame) => number;
    beckon: (cell: OrbCell, { t }: OrbFrame) => number;
    form: (cell: OrbCell, { t }: OrbFrame) => number;
    sweep: (cell: OrbCell, { t }: OrbFrame) => number;
    /** Not heard, still there: the light goes back to a quiet ring. */
    ring: (cell: OrbCell, { t, since }: OrbFrame) => number;
    /** The light has gone. A piece of the ring is left, and tries: a little further round, and falls back. */
    ember: (cell: OrbCell, frame: OrbFrame) => number;
    /** Stopped: the same piece, still. */
    dusk: (cell: OrbCell, frame: OrbFrame) => number;
    sunset: (cell: OrbCell, { since }: OrbFrame) => number;
};
type OrbMoveName = keyof typeof orbMoves;
/** What the agent is doing. */
type OrbState = "connecting" | "idle" | "listening" | "hearing" | "thinking" | "searching" | "working" | "speaking" | "asking" | "muted" | "offline" | "error" | "ended";
/** The moves of each state, in the order they are taken. */
declare const orbStates: Readonly<Record<OrbState, readonly OrbMoveName[]>>;
/** Something that happens once, over whatever is going on. */
type OrbMoment = "insight" | "done" | "noticed" | "interrupted" | "refused" | "arrived";
/** How long each takes in seconds, and its light by `at`, the seconds since it began. */
declare const orbMoments: Readonly<Record<OrbMoment, readonly [seconds: number, light: (cell: OrbCell, at: number, frame: OrbFrame) => number]>>;

/** What the orb is told in every frame. */
interface OrbReading {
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
type OrbPixel = number | {
    light: number;
    color?: string;
};
/** Asked for every square in every frame. `undefined` leaves the square to the orb's own move, which is in `under`. */
type OrbPaint = (cell: OrbCell, frame: OrbFrame, under: number) => OrbPixel | undefined;
/** Rows of text, one sign a square (a space or "." is dark, "1" to "9" tenths of light, anything else full), or anything a canvas can draw. */
type OrbPicture = readonly string[] | CanvasImageSource | ImageData;
interface OrbShowOptions {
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
interface OrbEngine {
    /** The squares: how many across, and each with its place. The same objects from frame to frame until the size changes. */
    grid: () => {
        across: number;
        cells: readonly Readonly<OrbCell>[];
    };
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
/** How many squares across, for a width in px: enough to be fine, few enough to stay squares. */
declare const orbAcross: (px: number) => number;
/** A number for a name: the same name has the same orb everywhere. */
declare function orbSeed(seed?: number | string): number;
/**
 * Draws an orb on a square canvas until it is stopped, asking `read` in every frame. `AgentOrb` is this in React; use it
 * alone where there is none. It rests while the canvas is out of sight or the page hidden.
 */
declare function createOrb(canvas: HTMLCanvasElement, read: () => OrbReading): OrbEngine;

type AgentOrbLevel = AudioLevelSource | (() => number);
interface AgentOrbProps {
    /** What the agent is doing. A change is a soft passing over, never a cut. */
    state: OrbState;
    /**
     * The voice, while `hearing` or `speaking`: a function asked in every frame for how loud it is (0 to 1), or something
     * to listen to: a `MediaStream`, a playing `<audio>`, an `AnalyserNode`. Give both sides with `{ hearing, speaking }`.
     */
    level?: AgentOrbLevel | {
        hearing?: AgentOrbLevel | null;
        speaking?: AgentOrbLevel | null;
    } | null;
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
type AgentOrbHandle = Omit<OrbEngine, "stop">;
/**
 * The agent itself, where there is no text to look at: a round of small squares over which light moves. It is flat, has no
 * face and does not repeat itself. Each state has several moves and takes them in turn; its figures grow as a crystal's
 * do, differently for each `seed`; a voice runs over it as waves.
 */
declare const AgentOrb: React.ForwardRefExoticComponent<AgentOrbProps & React.RefAttributes<AgentOrbHandle>>;

interface LiveCaption {
    id: string;
    /** Who says it. */
    from: "user" | "agent";
    /** What has been said so far. */
    text: ReactNode;
    /** Still being said: it is not read out yet. */
    live?: boolean;
    /** It was cut short here: the short line stands where. */
    interrupted?: boolean;
}
interface LiveCaptionsProps {
    captions: readonly LiveCaption[];
    /** How many are shown, the newest last. `Infinity` for all. @defaultValue 2 */
    max?: number;
    align?: "center" | "start";
    /** Said to a screen reader before a caption. @defaultValue "You" and "Agent" */
    labels?: {
        user?: string;
        agent?: string;
        interrupted?: string;
    };
    className?: string;
}
/**
 * What both sides of a live conversation say, as they say it: the agent's in ink, the user's quieter, older ones fading.
 * Room for `max` short captions is kept, so nothing round it moves.
 */
declare function LiveCaptions({ captions, max, align, labels, className }: LiveCaptionsProps): React.JSX.Element;

/** One switch of the row. */
interface CallToggle {
    on: boolean;
    onChange: (on: boolean) => void;
    disabled?: boolean;
    /** Why it cannot be used: said on hover, on focus and to a screen reader. */
    disabledReason?: ReactNode;
}
interface CallControl {
    key: string;
    label: string;
    icon: ReactNode;
    pressed?: boolean;
    onSelect: () => void;
    disabled?: boolean;
    disabledReason?: ReactNode;
}
interface CallControlsProps {
    /** `on` while the microphone is open. */
    microphone?: CallToggle;
    camera?: CallToggle;
    screen?: CallToggle;
    captions?: CallToggle;
    onHangUp?: () => void;
    /** Your own, before the last button. */
    extra?: readonly CallControl[];
    /** Each says what a press does. */
    labels?: {
        group?: string;
        mute?: string;
        unmute?: string;
        cameraOn?: string;
        cameraOff?: string;
        share?: string;
        stopSharing?: string;
        showCaptions?: string;
        hideCaptions?: string;
        hangUp?: string;
    };
    /**
     * `sm` is 28 px, `md` 36 px and `lg` 44 px. Under a finger all but `sm` are 44 px.
     * @defaultValue what the `LiveCallShell` around them asks for: `lg` over the whole screen, `sm` in a pill, else `md`
     */
    size?: "sm" | "md" | "lg";
    className?: string;
}
/** The buttons of a live call: microphone, camera, screen, captions, and the one that ends it. */
declare function CallControls({ microphone, camera, screen, captions, onHangUp, extra, labels, size: given, className }: CallControlsProps): React.JSX.Element;

interface CameraPreviewProps {
    /** The camera or the shared screen. The host opens and stops it. `null` while it is being opened. */
    stream: MediaStream | null;
    /** As in a mirror: for a camera that faces the user, not for a screen or the camera at the back. @defaultValue false */
    mirrored?: boolean;
    /** `contain` shows all of a screen; `cover` fills the box with a camera. @defaultValue "cover" */
    fit?: "cover" | "contain";
    /** Another camera. The button is there with it. */
    onSwitch?: () => void;
    /** As a small window in a corner. */
    minimized?: boolean;
    onMinimizedChange?: (minimized: boolean) => void;
    /** It could not be opened: said in place of the picture. */
    error?: string;
    label?: string;
    labels?: {
        switchCamera?: string;
        minimize?: string;
        restore?: string;
        opening?: string;
    };
    className?: string;
}
/** What the agent is being shown: the picture of a camera or a screen, with its few buttons on it. Without sound. */
declare function CameraPreview({ stream, mirrored, fit, onSwitch, minimized, onMinimizedChange, error, label, labels, className }: CameraPreviewProps): React.JSX.Element;

interface LiveCallShellProps {
    /** The agent: an `AgentOrb`. A function is told whether the room is small (a picture is shown, or the call is minimised) and gives an orb for it. */
    orb: ReactNode | ((small: boolean) => ReactNode);
    /** A word or two under the orb: what is going on. */
    status?: ReactNode;
    /** `LiveCaptions`. */
    captions?: ReactNode;
    /** `CameraPreview`, or whatever the agent is being shown. The orb makes room for it. */
    picture?: ReactNode;
    /** `CallControls`. */
    controls?: ReactNode;
    /** At the top: who it is, how long it has been. */
    header?: ReactNode;
    /** Above the controls: something still to be settled (a lost connection, a question with its answers). */
    notice?: ReactNode;
    /** `screen` covers the window, `panel` fills the box it stands in, `pill` is a small capsule to keep beside other work. @defaultValue "panel" */
    variant?: "screen" | "panel" | "pill";
    /** @defaultValue "Live conversation" */
    label?: string;
    className?: string;
}
/**
 * A live conversation, laid out: the agent in the middle, what is said under it, the buttons at the foot. Held sideways
 * the words stand beside the agent; with a picture the agent grows small beside its words. It keeps clear of notches and
 * home bars, and holds no state: what is shown is what is given.
 */
declare function LiveCallShell({ orb, status, captions, picture, controls, header, notice, variant, label, className }: LiveCallShellProps): React.JSX.Element;

/** What a host knows of a live conversation. */
interface CallFacts {
    /** @defaultValue "open" */
    connection?: "connecting" | "open" | "lost" | "failed" | "closed";
    muted?: boolean;
    userSpeaking?: boolean;
    agentSpeaking?: boolean;
    /** The agent works on an answer; name what it does where that is known. */
    busy?: boolean | "thinking" | "searching" | "working";
    /** Something waits for the user's word. */
    waiting?: boolean;
    /** Nobody has said anything for a while. */
    resting?: boolean;
}
/** The one state to show for all that is so at once: a broken line before anything, then whoever is speaking, then work. */
declare function callState({ connection, muted, userSpeaking, agentSpeaking, busy, waiting, resting }: CallFacts): OrbState;

export { AgentOrb, type AgentOrbHandle, type AgentOrbLevel, type AgentOrbProps, type AudioLevelReader, type AudioLevelSource, type CallControl, CallControls, type CallControlsProps, type CallFacts, type CallToggle, CameraPreview, type CameraPreviewProps, type CrystalOptions, LiveCallShell, type LiveCallShellProps, type LiveCaption, LiveCaptions, type LiveCaptionsProps, type OrbCell, type OrbEngine, type OrbFrame, type OrbMoment, type OrbMove, type OrbMoveName, type OrbPaint, type OrbPicture, type OrbPixel, type OrbReading, type OrbShowOptions, type OrbState, audioLevel, bell, callState, clamp, createOrb, crystal, fract, lit, orbAcross, orbMoments, orbMoves, orbSeed, orbStates, ridge, smooth, water, weather };
