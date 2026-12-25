"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type HTMLAttributes } from "react";
import { cn } from "../lib/cn";
import { onScreen } from "../live/ticker";
import { TextShimmer } from "../primitives/text-shimmer";

/**
 * AgentLoading — a pixel-grid loader with a shimmering label and an elapsed
 * clock, for the wait before an agent's first token or a long tool call.
 * Adapted from Beautiful UI's `components/primitives/LoadingState.tsx` at
 * commit 44a274e598395ab61e7c96c26fda2758780253b7 (MIT): the Drive / Dots /
 * Orbit grids and the label + mono timer layout. The Surfer video variant is
 * left out. It sits in the same row geometry as `AgentRunStatus` (13px label,
 * 14px indicator box, monochrome activity, muted meta) so the two can
 * replace each other in place. Elapsed time counts from the host's
 * `startedAt`, so remounting does not reset it.
 */

export type AgentLoadingVariant = "drive" | "dots" | "orbit";

export interface AgentLoadingProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /** The single visible and accessible status text. */
    label: string;
    variant?: AgentLoadingVariant;
    /** Epoch ms the work started. Without it the clock counts from mount. */
    startedAt?: number;
    /** Show the elapsed clock. @defaultValue true */
    showElapsed?: boolean;
    /** Format the elapsed seconds. Defaults to `4.2s` / `1m 3.0s`. */
    formatElapsed?: (seconds: number) => string;
}

// chevron wavefront: column plus distance from the middle row, 90 ms apart
const CHEVRON = Array.from({ length: 9 }, (_, i) => ((i % 3) + Math.abs(Math.floor(i / 3) - 1)) * 90);
const ORBIT_ORDER = [0, 1, 2, 5, 8, 7, 6, 3];
const ORBIT = Array.from({ length: 9 }, (_, i) => {
    const k = ORBIT_ORDER.indexOf(i);
    return k === -1 ? null : k * 110;
});

const PATTERNS: Record<AgentLoadingVariant, { delays: readonly (number | null)[]; duration: number; round: boolean }> = {
    drive: { delays: CHEVRON, duration: 650, round: false },
    dots: { delays: CHEVRON, duration: 650, round: true },
    orbit: { delays: ORBIT, duration: 950, round: false },
};

const defaultFormat = (s: number) => (s < 60 ? `${s.toFixed(1)}s` : `${Math.floor(s / 60)}m ${(s % 60).toFixed(1)}s`);

/**
 * The running clock, written straight into its element ten times a second: as state it drew the whole loader each
 * time, on screen or not. Returns the element's ref and the words for this render.
 */
function useElapsed(startedAt: number | undefined, on: boolean, format: (seconds: number) => string) {
    const [mountedAt] = useState(() => Date.now());
    const from = startedAt ?? mountedAt;
    const ref = useRef<HTMLSpanElement>(null);
    const read = () => format(Math.max(0, (Date.now() - from) / 1000));
    const latest = useRef(read);
    const write = () => {
        const next = latest.current();
        if (ref.current && ref.current.textContent !== next) ref.current.textContent = next;
    };
    // after every render too: React leaves the element alone when its own words have not changed
    useLayoutEffect(() => {
        latest.current = read;
        write();
    });
    useEffect(() => {
        const element = ref.current;
        if (!on || !element) return;
        let timer: ReturnType<typeof setInterval> | undefined;
        const run = (seen: boolean) => {
            clearInterval(timer);
            timer = undefined;
            if (!seen) return;
            write();
            timer = setInterval(write, 100);
        };
        run(true);
        const unwatch = onScreen(element, run);
        return () => {
            clearInterval(timer);
            unwatch();
        };
    }, [on]); // eslint-disable-line react-hooks/exhaustive-deps
    return { ref, words: read() };
}

export function AgentLoading({ label, variant = "drive", startedAt, showElapsed = true, formatElapsed = defaultFormat, className, ...props }: AgentLoadingProps) {
    const { delays, duration, round } = PATTERNS[variant] ?? PATTERNS.drive;
    const clock = useElapsed(startedAt, showElapsed, formatElapsed);
    return (
        <div role="status" aria-live="polite" data-yunui="agent-loading" data-variant={variant} className={cn("flex min-h-8 w-fit max-w-full min-w-0 items-center gap-2 py-1 text-ui text-muted-foreground", className)} {...props}>
            <span aria-hidden="true" className="grid size-3.5 shrink-0 grid-cols-[repeat(3,4px)] content-center justify-center gap-px">
                {delays.map((delay, i) => (
                    <span
                        key={i}
                        data-off={delay === null ? "" : undefined}
                        className={cn("yunui-pixel-cell size-1 bg-soft", round ? "rounded-full" : "rounded-[1px]")}
                        style={delay === null ? undefined : ({ "--yunui-pixel-delay": `${delay}ms`, "--yunui-pixel-dur": `${duration}ms` } as CSSProperties)}
                    />
                ))}
            </span>
            <TextShimmer text={label} className="min-w-0 max-w-xl truncate font-medium text-foreground" />
            {showElapsed ? (
                <span ref={clock.ref} aria-hidden="true" data-yunui="agent-loading-elapsed" className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                    {clock.words}
                </span>
            ) : null}
        </div>
    );
}

export default AgentLoading;
