"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, Clock, Loader2 } from "lucide-react";
import { cn } from "../lib/cn";

export type InlineStatusKind = "pending" | "processing" | "completed" | "failed";

interface InlineStatusProps {
    /** Job phase: drives the icon and color; only `processing` spins. */
    status: InlineStatusKind;
    /** The label for this status (host-supplied; no bundled copy). */
    label?: React.ReactNode;
    /** When in-progress and > 0, the percent replaces the label. */
    progress?: number;
    /** Icon size in px. */
    size?: number;
    className?: string;
}

const inlineStatusConfig: Record<InlineStatusKind, { icon: typeof Loader2; className: string }> = {
    pending: { icon: Clock, className: "text-muted-foreground" },
    processing: { icon: Loader2, className: "text-muted-foreground" },
    completed: { icon: CheckCircle2, className: "text-success" },
    failed: { icon: AlertCircle, className: "text-error" },
};

/** An async job in one line: a coloured mark, then a label or percent in ordinary ink, as `Badge`.
 *  For a presence dot use `StatusIndicator`; for an approval pill, `StatusBadge`. */
export function InlineStatus({ status, label, progress, size = 12, className }: InlineStatusProps) {
    const config = inlineStatusConfig[status];
    const Icon = config.icon;
    const isProcessing = status === "processing" || status === "pending";
    return (
        <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums text-soft", className)}>
            <Icon size={size} aria-hidden="true" className={cn("shrink-0", config.className, status === "processing" && "animate-spin motion-reduce:animate-none")} />
            <span>{isProcessing && progress !== undefined && progress > 0 ? `${progress}%` : label}</span>
        </span>
    );
}
