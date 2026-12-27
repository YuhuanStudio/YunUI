"use client";

import { useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { SplitHandle } from "../lib/split-handle";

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
    /** From `xl` up, a handle between the columns sets the inspector's width. `detailWidth` is then where it rests. */
    resizable?: boolean;
    /** The width kept by the host; without it the layout keeps its own. */
    width?: number;
    onWidthChange?: (width: number) => void;
    /** @defaultValue 240 and 640 */
    detailMin?: number;
    detailMax?: number;
    /** @defaultValue "Resize inspector" */
    resizeLabel?: string;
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
    resizable = false,
    width,
    onWidthChange,
    detailMin = 240,
    detailMax = 640,
    resizeLabel = "Resize inspector",
    className,
}: WorkspaceLayoutProps) {
    const [own, setOwn] = useState<number>();
    const held = resizable ? width ?? own ?? detailWidth : detailWidth;
    const box = useRef<HTMLDivElement>(null);
    /** `glide`: a key or a double press moves the column; a hand is followed at once. */
    const write = (size: number, glide = false) => {
        box.current?.toggleAttribute("data-glide", glide);
        box.current?.style.setProperty("--workspace-detail-width", `${size}px`);
    };
    const commit = (size: number) => {
        write(size, size !== held);
        setOwn(size);
        onWidthChange?.(size);
    };
    return (
        <div
            ref={box}
            data-yunui="workspace-layout"
            className={cn("flex min-w-0 flex-col gap-4 xl:min-h-0 xl:flex-row", resizable && "xl:gap-0", scroll && "xl:h-full", className)}
            style={{ "--workspace-detail-width": `${held}px` } as CSSProperties}
        >
            <div data-slot="list" className={cn("min-w-0 xl:flex-1", scroll && "xl:min-h-0 xl:overflow-y-auto")}>
                {list}
            </div>
            {resizable && <SplitHandle className="hidden w-4 xl:block" label={resizeLabel} value={held} min={detailMin} max={detailMax} grow={-1} rest={detailWidth} onLive={write} onCommit={commit} />}
            <aside
                data-slot="detail"
                data-resizable={resizable ? "" : undefined}
                aria-label={detailLabel}
                className={cn(
                    "min-w-0 xl:block xl:w-(--workspace-detail-width) xl:shrink-0 motion-safe:in-data-glide:transition-[width] motion-safe:in-data-glide:duration-(--dur-base) motion-safe:in-data-glide:ease-(--ease-standard)",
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
