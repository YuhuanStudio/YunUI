"use client";

import { useEffect, useRef, useState, type HTMLAttributes } from "react";
import { Check, CircleAlert, Clock3, Loader2, Sparkles, X } from "lucide-react";
import { cn } from "../lib/cn";
import { TextShimmer } from "../primitives/text-shimmer";

export type AgentRunPhase =
    | "thinking"
    | "acting"
    | "observing"
    | "reflecting"
    | "responding"
    | "waiting";

export type AgentRunTerminalPhase = "completed" | "failed" | "cancelled";
/** Additive runtime phase type; `AgentRunPhase` remains the legacy activity union. */
export type AgentRunState = AgentRunPhase | AgentRunTerminalPhase;

export interface AgentRunStatusProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /** Runtime-owned summary of the one activity currently in progress. */
    label: string;
    phase?: AgentRunState;
    /** Keeps the row layout stable while disabling decorative motion. */
    active?: boolean;
    /**
     * Host-formatted elapsed time ("14s"). Shown in tabular numerals after the label; the
     * component never runs its own clock, so it can only show a value the engine reported.
     */
    elapsed?: string;
}

/**
 * Single-line activity state based on Beautiful UI's compact status header in
 * `components/primitives/ThinkingState.tsx` at commit
 * `44a274e598395ab61e7c96c26fda2758780253b7` (MIT). This row stays separate
 * from AgentTimeline so the host can show a current activity without adding a
 * second status badge to every durable process row.
 */
export function AgentRunStatus({
    label,
    phase = "thinking",
    active = !["waiting", "completed", "failed", "cancelled"].includes(phase),
    elapsed,
    className,
    ...props
}: AgentRunStatusProps) {
    // A new activity rolls in from below while the old one leaves upward (180ms).
    const lastLabel = useRef(label);
    const [leaving, setLeaving] = useState<{ id: number; text: string } | null>(null);
    const [rolled, setRolled] = useState(false);
    const leaveId = useRef(0);
    useEffect(() => {
        if (lastLabel.current === label) return;
        setLeaving({ id: ++leaveId.current, text: lastLabel.current });
        setRolled(true);
        lastLabel.current = label;
        const timer = setTimeout(() => setLeaving(null), 200);
        return () => clearTimeout(timer);
    }, [label]);

    const terminal = phase === "completed" || phase === "failed" || phase === "cancelled";
    const Icon = phase === "completed" ? Check
        : phase === "failed" ? CircleAlert
            : phase === "cancelled" ? X
                : phase === "waiting" ? Clock3
                    : phase === "thinking" && active ? Sparkles
                        : active ? Loader2 : Clock3;

    return (
        <div
            role="status"
            aria-live="polite"
            aria-atomic="true"
            data-yunui="agent-run-status"
            data-phase={phase}
            data-active={active || undefined}
            className={cn("flex min-h-8 w-fit max-w-full min-w-0 items-center gap-2 py-1 text-[13px] text-muted-foreground", className)}
            {...props}
        >
            <Icon
                data-run-status-indicator
                aria-hidden
                className={cn(
                    "h-3.5 w-3.5 shrink-0",
                    active && !terminal && phase === "thinking" ? "text-primary" : "",
                    active && !terminal && phase !== "thinking" ? "motion-safe:animate-spin text-primary" : "",
                    phase === "completed" ? "text-(--success)" : "",
                    phase === "failed" ? "text-(--error)" : "",
                )}
            />
            <span className="yunui-roll min-w-0 max-w-xl">
                {leaving ? <span key={leaving.id} aria-hidden className="yunui-roll-out truncate font-medium text-foreground">{leaving.text}</span> : null}
                <span key={label} className={cn("min-w-0 truncate", rolled && "yunui-roll-in")}>
                    <TextShimmer
                        text={label}
                        active={active && !terminal}
                        data-run-status-label
                        className="min-w-0 max-w-xl truncate font-medium text-foreground"
                    />
                </span>
            </span>
            {elapsed ? <span data-run-status-elapsed className="shrink-0 text-[12px] tabular-nums text-muted-foreground">{elapsed}</span> : null}
        </div>
    );
}

export default AgentRunStatus;
