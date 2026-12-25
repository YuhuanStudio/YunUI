"use client";

import { type CSSProperties, type ElementType, type ReactNode } from "react";
import { cn } from "../lib/cn";

// =====================================================
// WORKSPACE LAYOUT / GROUP LABEL
// Ported in spirit from YunAudio's three-column MainWindow ("columns separated by space rather
// than rules: the cards already carry the boundaries, and a 1px line through the middle of a
// card layout is what made this read as a wireframe") and its `sectionHeading`.
// =====================================================

export interface WorkspaceLayoutProps {
    /** The flexible master column. */
    list: ReactNode;
    /** The inspector column. */
    detail: ReactNode;
    /** Fixed inspector width in px from the `xl` breakpoint up. Default 360. */
    detailWidth?: number;
    /**
     * Below `xl` the inspector is hidden by default so the host can open it in a Sheet. Set
     * `stackDetail` to render it under the list instead.
     */
    stackDetail?: boolean;
    /** Scroll each column independently from `xl` up. The layout then needs a bounded height (`h-full`, `h-dvh`, ...). */
    scroll?: boolean;
    /** Accessible name of the inspector region. */
    detailLabel?: string;
    className?: string;
}

/**
 * Master/detail layout: a flexible list and a fixed-width inspector column, `gap-4`, no rules between
 * them. Below `xl` only the list shows (or both stacked with `stackDetail`).
 */
export function WorkspaceLayout({
    list,
    detail,
    detailWidth = 360,
    stackDetail = false,
    scroll = false,
    detailLabel,
    className,
}: WorkspaceLayoutProps) {
    return (
        <div
            data-yunui="workspace-layout"
            className={cn("flex min-w-0 flex-col gap-4 xl:min-h-0 xl:flex-row", scroll && "xl:h-full", className)}
            style={{ "--workspace-detail-width": `${detailWidth}px` } as CSSProperties}
        >
            <div data-slot="list" className={cn("min-w-0 xl:flex-1", scroll && "xl:min-h-0 xl:overflow-y-auto")}>
                {list}
            </div>
            <aside
                data-slot="detail"
                aria-label={detailLabel}
                className={cn(
                    "min-w-0 xl:block xl:w-(--workspace-detail-width) xl:shrink-0",
                    stackDetail ? "block" : "hidden",
                    scroll && "xl:min-h-0 xl:overflow-y-auto"
                )}
            >
                {detail}
            </aside>
        </div>
    );
}

export interface GroupLabelProps {
    /** The small label above a card. */
    title: ReactNode;
    /** One-line caption beside the title. */
    description?: ReactNode;
    /** Slot on the right, usually a ghost button ("Refresh"). */
    action?: ReactNode;
    /** Element for the title. Default `h3`. */
    as?: ElementType;
    className?: string;
}

/** Section heading that sits above a card instead of inside it. Uses the existing `.text-label` style. */
export function GroupLabel({ title, description, action, as: Title = "h3", className }: GroupLabelProps) {
    return (
        // Always 36px: with or without a caption or a button, the cards under two labels start on one line.
        <div data-yunui="group-label" className={cn("flex h-9 items-center justify-between gap-3 px-1 pb-2", className)}>
            <div className="flex min-w-0 items-baseline gap-2">
                <Title className="text-label m-0 shrink-0">{title}</Title>
                {description != null ? <p title={typeof description === "string" ? description : undefined} className="m-0 min-w-0 truncate text-xs text-muted-foreground">{description}</p> : null}
            </div>
            {action != null ? <div className="shrink-0">{action}</div> : null}
        </div>
    );
}
