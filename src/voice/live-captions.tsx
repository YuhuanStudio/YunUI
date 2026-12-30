"use client";

import { type ReactNode } from "react";
import { cn } from "../lib/cn";

export interface LiveCaption {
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

export interface LiveCaptionsProps {
    captions: readonly LiveCaption[];
    /** How many are shown, the newest last. `Infinity` for all. @defaultValue 2 */
    max?: number;
    align?: "center" | "start";
    /** Said to a screen reader before a caption. @defaultValue "You" and "Agent" */
    labels?: { user?: string; agent?: string; interrupted?: string };
    className?: string;
}

/**
 * What both sides of a live conversation say, as they say it: the agent's in ink, the user's quieter, older ones fading.
 * Room for `max` short captions is kept, so nothing round it moves.
 */
export function LiveCaptions({ captions, max = 2, align = "center", labels, className }: LiveCaptionsProps) {
    const shown = max === Infinity ? captions : captions.slice(-Math.max(1, max));
    const said = shown.filter((caption) => !caption.live).at(-1);
    const name = (from: LiveCaption["from"]) => (from === "user" ? (labels?.user ?? "You") : (labels?.agent ?? "Agent"));
    return (
        <div data-yunui="live-captions" className={cn("flex min-h-[6.5rem] w-full min-w-0 max-w-md flex-col justify-end gap-2 text-pretty", align === "center" ? "text-center" : "text-start", className)}>
            {shown.map((caption, i) => (
                <p key={caption.id} data-from={caption.from} className={cn("m-0 break-words leading-relaxed transition-opacity duration-(--dur-slow) motion-reduce:transition-none", caption.from === "user" ? "text-sm text-muted-foreground" : "text-base text-foreground", i < shown.length - 1 && "opacity-60")}>
                    <span className="sr-only">{name(caption.from)}: </span>
                    {caption.text}
                    {caption.interrupted && (
                        <>
                            <span aria-hidden="true" title={labels?.interrupted ?? "Interrupted"} className="ms-1.5 inline-block h-[0.95em] w-[3px] translate-y-[0.15em] rounded-full bg-(--line-ink) opacity-50" />
                            <span className="sr-only"> ({labels?.interrupted ?? "Interrupted"})</span>
                        </>
                    )}
                </p>
            ))}
            {/* read out once it is whole: a caption that grows would be read from its start at every word */}
            <span role="status" className="sr-only">{said && <>{name(said.from)}: {said.text}</>}</span>
        </div>
    );
}
