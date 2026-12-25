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
    idle: "var(--color-faint)",
    connecting: "var(--warning)",
    open: "var(--success)",
    closed: "var(--color-faint)",
    error: "var(--error)",
};

export function StreamHealth({ title, state, stateLabel, rows, note, action, className }: StreamHealthProps) {
    // The source most rows share is said once, by the note or beside the state; a row names its own only where it differs.
    const counts = new Map<ReactNode, number>();
    for (const row of rows) if (row.source != null) counts.set(row.source, (counts.get(row.source) ?? 0) + 1);
    const [common] = [...counts].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1])[0] ?? [];
    return (
        <section data-yunui="stream-health" data-state={state} className={cn("rounded-2xl border border-border bg-card p-4", className)}>
            <header className="mb-2 flex items-center justify-between gap-3">
                <div className="min-w-0">
                    <h3 className="m-0 text-sm font-semibold">{title}</h3>
                    <p className="m-0 flex items-center gap-1.5 text-2xs text-muted-foreground">
                        <span aria-hidden className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: DOT[state] }} />
                        {stateLabel}
                        {common != null && note == null && <span>· {common}</span>}
                    </p>
                </div>
                {action != null && <div className="shrink-0">{action}</div>}
            </header>
            <dl className="m-0 divide-y divide-hairline border-t border-hairline">
                {rows.map((r, i) => (
                    <div key={i} className="flex min-h-8 items-center justify-between gap-3 text-ui">
                        <dt className="min-w-0 truncate text-muted-foreground">
                            {r.label}
                            {r.source != null && r.source !== common && <span className="ml-1.5 text-2xs">{r.source}</span>}
                        </dt>
                        <dd className="m-0 shrink-0 text-right tabular-nums" title={r.value == null ? r.unknownTitle : undefined}>
                            {r.value == null ? "—" : r.value}
                            {r.value != null && r.unit != null && <span className="ml-0.5 text-2xs text-muted-foreground">{r.unit}</span>}
                        </dd>
                    </div>
                ))}
            </dl>
            {note != null && <p className="m-0 border-t border-hairline pt-2 text-2xs text-muted-foreground">{note}</p>}
        </section>
    );
}
