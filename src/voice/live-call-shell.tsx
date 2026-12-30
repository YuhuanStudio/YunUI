"use client";

import { type ReactNode } from "react";
import { cn } from "../lib/cn";
import { CallSize } from "./call-size";

export interface LiveCallShellProps {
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
export function LiveCallShell({ orb, status, captions, picture, controls, header, notice, variant = "panel", label = "Live conversation", className }: LiveCallShellProps) {
    const small = variant === "pill" || picture != null;
    const agent = typeof orb === "function" ? orb(small) : orb;
    if (variant === "pill") {
        return (
            <section aria-label={label} data-yunui="live-call" data-variant="pill" className={cn("inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-card p-1 ps-2 shadow-raised", className)}>
                {agent}
                {(header != null || status != null) && <div className="min-w-0 flex-1 truncate text-xs">{header}{header != null && status != null && <span className="text-muted-foreground"> · </span>}{status != null && <span className="text-muted-foreground">{status}</span>}</div>}
                <CallSize.Provider value="sm">{controls}</CallSize.Provider>
            </section>
        );
    }
    return (
        <section
            aria-label={label}
            data-yunui="live-call"
            data-variant={variant}
            className={cn(
                "yunui-live-call flex min-h-0 min-w-0 flex-col bg-background text-foreground",
                variant === "screen" ? "fixed inset-0 z-50 h-dvh pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pt-[env(safe-area-inset-top)]" : "size-full",
                className,
            )}
        >
            {header != null && <div className="flex min-h-12 shrink-0 items-center justify-center gap-2 px-4 pt-2 text-center text-xs text-muted-foreground">{header}</div>}
            <div className="yunui-live-stage flex min-h-0 flex-1 px-5" data-picture={picture != null || undefined}>
                {picture != null && <div className="yunui-live-picture min-h-0 min-w-0">{picture}</div>}
                <div className="yunui-live-agent flex min-w-0">
                    <div className="flex shrink-0 flex-col items-center gap-3">
                        {agent}
                        {status != null && <div role="status" className={cn("text-xs text-muted-foreground", picture != null && "sr-only")}>{status}</div>}
                    </div>
                    {captions != null && <div className="yunui-live-words min-w-0">{captions}</div>}
                </div>
            </div>
            {notice != null && <div className="mx-auto w-full max-w-md shrink-0 px-5 pt-3">{notice}</div>}
            {controls != null && <div className="shrink-0 px-4 py-4"><CallSize.Provider value={variant === "screen" ? "lg" : "md"}>{controls}</CallSize.Provider></div>}
        </section>
    );
}
