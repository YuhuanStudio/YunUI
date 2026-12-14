"use client";

import { type ReactNode } from "react";
import { cn } from "../lib/cn";

// =====================================================
// STREAM HEALTH
// The state of one live stream (a realtime socket, an SSE feed) and the few numbers that say
// whether it is healthy. It keeps what the browser measured apart from what the server reported:
// every row names its source, and a figure nobody measured is an em dash, never 0.
// =====================================================

export type StreamState = "idle" | "connecting" | "open" | "closed" | "error";

export interface StreamHealthRow {
    label: ReactNode;
    /** Pass null when unmeasured: rendered as an em dash with `unknownTitle`. */
    value: ReactNode | null;
    unit?: ReactNode;
    /** Where the number comes from: "browser" or "server", so the two never blur. */
    source?: ReactNode;
    unknownTitle?: string;
}

export interface StreamHealthProps {
    title: ReactNode;
    state: StreamState;
    /** The state in words, from the host's dictionary. */
    stateLabel: ReactNode;
    rows: readonly StreamHealthRow[];
    /** One sentence under the rows: what the test did, or why it could not run. */
    note?: ReactNode;
    /** The action (a test button), at the right of the header. */
    action?: ReactNode;
    className?: string;
}

const DOT: Record<StreamState, string> = {
    idle: "var(--text-muted)",
    connecting: "var(--warning)",
    open: "var(--success)",
    closed: "var(--text-muted)",
    error: "var(--error)",
};

export function StreamHealth({ title, state, stateLabel, rows, note, action, className }: StreamHealthProps) {
    return (
        <section data-yunui="stream-health" data-state={state} className={cn("rounded-2xl bg-(--bg-elevated) px-4 py-3", className)}>
            <header className="mb-2 flex items-center justify-between gap-3">
                <div className="min-w-0">
                    <h3 className="m-0 text-base font-semibold">{title}</h3>
                    <p className="m-0 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <span aria-hidden className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: DOT[state] }} />
                        {stateLabel}
                    </p>
                </div>
                {action != null && <div className="shrink-0">{action}</div>}
            </header>
            <dl className="m-0 grid gap-y-1">
                {rows.map((r, i) => (
                    <div key={i} className="flex items-baseline justify-between gap-3 text-[13px]">
                        <dt className="text-muted-foreground">
                            {r.label}
                            {r.source != null && <span className="ml-1.5 text-xs opacity-70">{r.source}</span>}
                        </dt>
                        <dd className="m-0 tabular-nums" title={r.value == null ? r.unknownTitle : undefined}>
                            {r.value == null ? "—" : r.value}
                            {r.value != null && r.unit != null && <span className="text-xs text-muted-foreground">{r.unit}</span>}
                        </dd>
                    </div>
                ))}
            </dl>
            {note != null && <p className="m-0 mt-2 text-xs text-muted-foreground">{note}</p>}
        </section>
    );
}
