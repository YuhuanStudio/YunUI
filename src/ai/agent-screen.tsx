"use client";

import * as React from "react";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode, type SyntheticEvent } from "react";
import { createPortal } from "react-dom";
import { Circle, Maximize2, Square } from "lucide-react";
import { cn } from "../lib/cn";
import { useLatch } from "../lib/lazy-overlay";
import { mergeLabels } from "../lib/merge-labels";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { Button } from "../primitives/button";
import { IconAction } from "../primitives/parts";
import { StateMessage } from "../primitives/state-message";

// The viewer and its dialog are fetched when a screen is first opened (or the button for it is pointed at).
const viewerModule = () => import("./agent-screen-viewer");
const Viewer = React.lazy(() => viewerModule().then((m) => ({ default: m.AgentScreenViewer })));

export type AgentScreenStatus = "connecting" | "live" | "paused" | "ended" | "failed";

export interface AgentScreenLabels {
    connecting: string;
    live: string;
    paused: string;
    ended: string;
    failed: string;
    retry: string;
    open: string;
    close: string;
    takeOver: string;
    handBack: string;
    /** Beside the status while the person drives. */
    inControl: string;
    record: string;
    stopRecording: string;
    recording: string;
    /** The short word beside the clock. */
    rec: string;
    /** The same when the session failed or ended while recording. */
    recStopped: string;
    /** What the picture is, to a screen reader. */
    screen: string;
    pointer: string;
}

const LABELS: AgentScreenLabels = {
    connecting: "Connecting to the screen…",
    live: "Live",
    paused: "Paused",
    ended: "Session ended",
    failed: "Connection failed",
    retry: "Retry",
    open: "Open screen",
    close: "Close",
    takeOver: "Take over",
    handBack: "Hand back",
    inControl: "You are in control",
    record: "Record",
    stopRecording: "Stop recording",
    recording: "Recording",
    rec: "Rec",
    recStopped: "Rec stopped",
    screen: "Screen",
    pointer: "Agent's pointer",
};

export interface AgentScreenProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "children"> {
    status: AgentScreenStatus;
    /** The window's title, or whose screen it is. */
    title: string;
    /** The page's address. */
    address?: string;
    /** A picture or a video of the screen. */
    src?: string;
    /** When the address does not end in a video's extension. */
    mediaType?: "image" | "video";
    /** A live element instead of `src`: a canvas, a video fed by a stream, an iframe. It is built once and moved between the card and the viewer. */
    children?: ReactNode;
    /** Width over height of the screen. A picture or video reports its own. @defaultValue 1.6 */
    aspectRatio?: number;
    /** Where the pointer is, as fractions of the screen from its top left; `null` for none. */
    pointer?: { x: number; y: number } | null;
    /** Who drives: shows Take over or Hand back. @defaultValue "agent" */
    controlledBy?: "agent" | "user";
    onTakeOver?: () => void;
    onHandBack?: () => void;
    recording?: boolean;
    /** When the recording began (epoch ms), so the clock survives a remount. Otherwise it counts from when this component first saw it. */
    recordingStartedAt?: number;
    /** Draws the Record and Stop button. */
    onRecordingChange?: (recording: boolean) => void;
    onRetry?: () => void;
    /** Why it failed or ended. */
    message?: ReactNode;
    /** The host's own buttons, beside Take over and Record in the viewer. */
    actions?: ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    labels?: Partial<AgentScreenLabels>;
}

const VIDEO = /\.(mp4|webm|ogv|mov|m4v)(\?|#|$)/i;
const fit = "block size-full object-contain";

const clock = (ms: number) => {
    const s = Math.max(0, Math.floor(ms / 1000));
    const two = (n: number) => String(n).padStart(2, "0");
    return `${s >= 3600 ? `${Math.floor(s / 3600)}:` : ""}${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
};

/** The running time, written into its own element: nothing else draws each second. */
function Elapsed({ from }: { from: number }) {
    const ref = useRef<HTMLSpanElement>(null);
    useEffect(() => {
        const write = () => { if (ref.current) ref.current.textContent = clock(Date.now() - from); };
        write();
        const timer = setInterval(write, 500);
        return () => clearInterval(timer);
    }, [from]);
    return <span ref={ref} className="tabular-nums">{clock(Date.now() - from)}</span>;
}

const DOT: Record<AgentScreenStatus, string> = {
    connecting: "bg-muted-foreground",
    live: "bg-(--success)",
    paused: "bg-(--warning)",
    ended: "bg-muted-foreground",
    failed: "bg-(--error)",
};

function Word({ dot, children }: { dot: string; children: ReactNode }) {
    return (
        <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs text-soft">
            <span aria-hidden className={cn("size-1.5 rounded-full", dot)} />
            {children}
        </span>
    );
}

/**
 * What an agent that uses a computer or a browser sees: a resting card that opens into a large viewer. The screen is
 * always whole, never cropped. Connecting to it, recording it and driving it are the host's; this draws them.
 */
export function AgentScreen({
    status, title, address, src, mediaType, children, aspectRatio, pointer, controlledBy = "agent", onTakeOver, onHandBack,
    recording = false, recordingStartedAt, onRecordingChange, onRetry, message, actions, open, defaultOpen = false, onOpenChange,
    labels, className, ...props
}: AgentScreenProps) {
    const text = mergeLabels(LABELS, labels);
    const [own, setOwn] = useState(defaultOpen);
    const shown = open ?? own;
    const setShown = (next: boolean) => {
        if (open === undefined) setOwn(next);
        onOpenChange?.(next);
    };

    const built = useLatch(shown);
    const opener = useRef<HTMLButtonElement>(null);

    // The clock lives here, not in the viewer: closing it does not stop the time.
    const since = useRef<number | null>(null);
    if (!recording) since.current = null;
    else if (since.current === null) since.current = Date.now();
    const from = recordingStartedAt ?? since.current;
    // A session that failed or ended records nothing more: the time stands, and the host is told.
    const over = status === "failed" || status === "ended";
    const stopped = useRef<number | null>(null);
    if (!over) stopped.current = null;
    else if (recording && from !== null && stopped.current === null) stopped.current = Date.now() - from;
    const tell = useRef(onRecordingChange);
    tell.current = onRecordingChange;
    const told = useRef(false);
    useEffect(() => {
        if (!over) told.current = false;
        else if (recording && !told.current) {
            told.current = true;
            tell.current?.(false);
        }
    }, [over, recording]);

    const [natural, setNatural] = useState<{ src: string; ratio: number }>();
    const ratio = aspectRatio ?? (natural && natural.src === src ? natural.ratio : 1.6);
    const measure = (width: number, height: number) => { if (src && width && height) setNatural({ src, ratio: width / height }); };

    // One element holds the screen and moves between the card and the viewer, so a canvas or a playing video is the
    // same one in both.
    const [holder, setHolder] = useState<HTMLDivElement | null>(null);
    useIsomorphicLayoutEffect(() => {
        const element = document.createElement("div");
        element.className = "absolute inset-0";
        setHolder(element);
        return () => element.remove();
    }, []);
    const card = useRef<HTMLDivElement | null>(null);
    const viewer = useRef<HTMLDivElement | null>(null);
    const place = useCallback(() => {
        const to = viewer.current ?? card.current;
        if (holder && to && holder.parentElement !== to) to.appendChild(holder);
    }, [holder]);
    useIsomorphicLayoutEffect(place);
    const cardSlot = useCallback((node: HTMLDivElement | null) => { card.current = node; }, []);
    const viewerSlot = useCallback((node: HTMLDivElement | null) => { viewer.current = node; place(); }, [place]);

    const seeing = status === "live" || status === "paused" || status === "ended";
    const hasMedia = Boolean(children) || Boolean(src);
    const video = mediaType ? mediaType === "video" : Boolean(src && VIDEO.test(src));
    const media = children ?? (src
        ? video
            ? <video src={src} autoPlay muted loop playsInline aria-label={`${text.screen}: ${title}`} className={fit} onLoadedMetadata={(e: SyntheticEvent<HTMLVideoElement>) => measure(e.currentTarget.videoWidth, e.currentTarget.videoHeight)} />
            : <img src={src} alt={`${text.screen}: ${title}`} draggable={false} className={fit} ref={(node) => { if (node?.complete) queueMicrotask(() => measure(node.naturalWidth, node.naturalHeight)); }} onLoad={(e) => measure(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)} />
        : null);

    const words = status === "connecting" ? text.connecting : status === "failed" ? text.failed : status === "ended" ? text.ended : null;
    const covered = status === "connecting" || status === "failed" || status === "ended" || !hasMedia;
    const screen = (
        <div data-status={status} className="relative size-full overflow-hidden bg-muted">
            {media != null && (
                <div className={cn("flex size-full items-center justify-center [&>canvas]:size-full [&>canvas]:object-contain [&>iframe]:size-full [&>iframe]:border-0 [&>video]:size-full [&>video]:object-contain", !seeing && "invisible")}>{media}</div>
            )}
            {pointer && status === "live" && (
                <div aria-hidden className="pointer-events-none absolute inset-0 transition-transform duration-(--dur-base) ease-(--ease-standard) motion-reduce:transition-none" style={{ transform: `translate(${pointer.x * 100}%, ${pointer.y * 100}%)` }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" data-pointer={text.pointer} className="absolute -left-1 -top-1 fill-foreground stroke-background" strokeWidth="1.5" strokeLinejoin="round">
                        <path d="M4.04 4.69a.5.5 0 0 1 .65-.65l16 6.5a.5.5 0 0 1-.06.95l-6.13 1.58a2 2 0 0 0-1.44 1.43l-1.57 6.13a.5.5 0 0 1-.95.06z" />
                    </svg>
                </div>
            )}
            {(covered || status === "paused") && (words || status === "paused") ? (
                <div className={cn("absolute inset-0 flex items-center justify-center", status === "ended" && hasMedia ? "bg-background/85" : status === "paused" ? "pointer-events-none items-end justify-start p-2" : "bg-muted")}>
                    {status === "paused"
                        ? <span className="rounded-full border border-border bg-popover px-2.5 py-1 text-xs text-soft shadow-raised">{text.paused}</span>
                        // Above the card's own "open" surface, so that Retry can be pressed there.
                        : <StateMessage size="panel" className={status === "failed" ? "relative z-20" : undefined} status={status === "connecting" ? "loading" : status === "failed" ? "error" : "empty"} title={words} description={status === "connecting" ? undefined : message} onRetry={status === "failed" ? onRetry : undefined} retryLabel={text.retry} />}
                </div>
            ) : null}
        </div>
    );

    const box: CSSProperties = { aspectRatio: String(ratio) };
    const statusWords = (
        <>
            {stopped.current !== null ? (
                <Word dot="bg-muted-foreground">
                    <span>{text.recStopped}</span>
                    <span className="tabular-nums">{clock(stopped.current)}</span>
                </Word>
            ) : recording && from !== null ? (
                <Word dot="bg-(--error)">
                    <span aria-hidden>{text.rec}</span>
                    <span className="sr-only">{text.recording}</span>
                    <Elapsed from={from} />
                </Word>
            ) : null}
            {/* while the screen itself says why it is empty, the words are only read out */}
            {words ? <span className="sr-only">{words}</span> : <Word dot={DOT[status]}>{controlledBy === "user" && status === "live" ? text.inControl : text[status]}</Word>}
        </>
    );
    const names = (heading: ReactNode) => (
        <div className="min-w-0 flex-1">
            {heading}
            {address ? <div title={address} dir="ltr" className="truncate text-left text-xs text-muted-foreground rtl:text-right">{address}</div> : null}
        </div>
    );
    const active = status === "live" || status === "paused";
    const drive = controlledBy === "user" ? onHandBack : onTakeOver;
    const controls = (active && (drive || onRecordingChange || actions)) || (recording && !over && onRecordingChange);

    return (
        <>
            <div data-yunui="agent-screen" className={cn("card flex min-w-0 flex-col p-1.5", className)} {...props}>
                {/* the picture sits inset, its corners concentric with the card's */}
                <div className="group/screen relative w-full overflow-hidden rounded-xl" style={box}>
                    <div ref={cardSlot} className="absolute inset-0" />
                    {/* a larger target for the pointer; the keyboard and touch have the button below */}
                    <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => setShown(true)} className="focus-ring-inset absolute inset-0 z-10 flex cursor-pointer rounded-xl items-center justify-center">
                        {seeing && hasMedia ? (
                            <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-border bg-popover px-3 text-xs font-medium text-foreground opacity-0 shadow-raised transition-opacity duration-(--dur-fast) group-hover/screen:opacity-100">
                                <Maximize2 className="size-3.5" />
                                {text.open}
                            </span>
                        ) : null}
                    </button>
                </div>
                <div className="flex min-w-0 items-center gap-3 pb-0.5 pe-0.5 ps-2 pt-1.5">
                    {names(<div title={title} className="truncate text-ui font-medium text-foreground">{title}</div>)}
                    <div role="status" className="flex shrink-0 items-center gap-3">{statusWords}</div>
                    <IconAction ref={opener} size="md" label={`${text.open}: ${title}`} className="hit-area" aria-haspopup="dialog" aria-expanded={shown} onPointerEnter={() => void viewerModule()} onFocus={() => void viewerModule()} onClick={() => setShown(true)}>
                        <Maximize2 aria-hidden />
                    </IconAction>
                </div>
            </div>
            {holder ? createPortal(screen, holder) : null}
            {built ? (
                <React.Suspense fallback={null}>
                    <Viewer
                        open={shown}
                        onOpenChange={setShown}
                        opener={opener}
                        screen={holder}
                        ratio={ratio}
                        closeLabel={text.close}
                        heading={names}
                        title={title}
                        status={statusWords}
                        slot={viewerSlot}
                    >
                        {controls ? (
                            <>
                                {actions}
                                {onRecordingChange ? (
                                    <Button type="button" size="sm" variant="secondary" onClick={() => onRecordingChange(!recording)}>
                                        {recording ? <Square aria-hidden className="size-3 fill-(--error) text-error" /> : <Circle aria-hidden className="size-3 fill-(--error) text-error" />}
                                        {recording ? text.stopRecording : text.record}
                                    </Button>
                                ) : null}
                                {active && drive ? (
                                    <Button type="button" size="sm" variant="primary" onClick={drive}>{controlledBy === "user" ? text.handBack : text.takeOver}</Button>
                                ) : null}
                            </>
                        ) : null}
                    </Viewer>
                </React.Suspense>
            ) : null}
        </>
    );
}
