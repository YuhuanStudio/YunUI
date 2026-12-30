"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { CopyButton, type CopyButtonLabels } from "../primitives/copy-button";
import { TextAction } from "../primitives/parts";

// =====================================================
// DETAIL ROW / DETAIL LIST / FIGURE
// Ported in spirit from YunDesign's `YunDetailRow` and YunAudio's `figure(...)`. A row is a
// quiet caption on the left and a mono value on the right. A value too long for that goes
// under the caption, left-aligned, bounded to a few lines with "Show all" to open it. A
// figure is the same idea stacked: caption above, value with a baseline-aligned unit.
// =====================================================

export type DetailTone = "neutral" | "success" | "warning" | "error";

const TONE_COLOR: Record<DetailTone, string | undefined> = {
    neutral: undefined,
    success: "var(--success)",
    warning: "var(--warning)",
    error: "var(--error)",
};

const clampStyle = (lines: number): CSSProperties => ({
    display: "-webkit-box",
    WebkitBoxOrient: "vertical",
    WebkitLineClamp: Math.max(1, Math.floor(lines)),
    overflow: "hidden",
});

export interface DetailRowProps {
    /** Caption on the left. Never shrinks and stays on one line. */
    label: ReactNode;
    /** Value on the right; one that does not fit beside the caption goes under it, left-aligned. */
    value: ReactNode;
    /** Colors the value; neutral uses the primary text color. Hue stays reserved for status. */
    tone?: DetailTone;
    /** Set the value in the monospaced face with tabular digits. Default true. */
    mono?: boolean;
    /** Maximum lines of the value before tail truncation. Default 3. */
    maxLines?: number;
    /** Tooltip with the full text. Defaults to the value when it is a string or number. */
    title?: string;
    /** The words of the button that opens a cut value. @defaultValue "Show all" / "Show less" */
    labels?: { showAll?: string; showLess?: string } & CopyButtonLabels;
    /** The text behind a copy button after the value. */
    copyValue?: string;
    className?: string;
}

/** Whether the clamp is hiding something. Measured when the value or its width changes, never at rest. */
function useClamped(open: boolean, value: ReactNode) {
    const ref = useRef<HTMLElement>(null);
    const [clamped, setClamped] = useState(false);
    // A node is new on every parent render and is not a reason to watch again: its size is, and that is observed.
    const changed = typeof value === "object" ? null : value;
    useEffect(() => {
        const node = ref.current;
        if (!node || open) return;
        const measure = () => setClamped(node.scrollHeight - node.clientHeight > 1);
        measure();
        if (typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(measure);
        observer.observe(node);
        return () => observer.disconnect();
    }, [open, changed]);
    return [ref, clamped] as const;
}

/** One caption/value line. Use inside `DetailList`. */
export function DetailRow({ label, value, tone = "neutral", mono = true, maxLines = 3, title, labels, copyValue, className }: DetailRowProps) {
    const fullText = title ?? (typeof value === "string" || typeof value === "number" ? String(value) : undefined);
    const [open, setOpen] = useState(false);
    const [ref, clamped] = useClamped(open, value);
    return (
        // Wrapping is what moves a long value under its caption: beside it, it is pushed to the right.
        <div data-yunui="detail-row" data-tone={tone} className={cn("flex flex-wrap items-baseline gap-x-3 gap-y-0.5", className)}>
            <dt title={typeof label === "string" ? label : undefined} className="max-w-[60%] shrink-0 truncate text-ui leading-snug text-muted-foreground">{label}</dt>
            <dd
                ref={ref}
                title={fullText}
                className={cn("yunui-fine-print m-0 ml-auto min-w-0 max-w-full [overflow-wrap:anywhere] text-2xs leading-snug text-foreground", mono && "font-mono font-medium tabular-nums", (clamped || open) && "order-2 basis-full")}
                style={{ ...(open ? { display: "block" } : clampStyle(maxLines)), color: TONE_COLOR[tone] }}
            >
                {value}
            </dd>
            {/* beside the value, never inside it: inside the clamp the button would count as a line too many */}
            {copyValue !== undefined && (
                <dd className={cn("m-0 -my-[3px] -ml-2 flex self-start", (clamped || open) && "order-1 ml-auto")}>
                    <CopyButton iconOnly value={copyValue} labels={labels} />
                </dd>
            )}
            {/* On the caption's line, which a cut value has left free: appearing after load, it moves nothing. */}
            {(clamped || open) && (
                <dd className={cn("order-1 -my-1 m-0 self-baseline", copyValue === undefined && "ml-auto")}>
                    <TextAction aria-expanded={open} onClick={() => setOpen(!open)} className="-mr-2 text-foreground">
                        {open ? (labels?.showLess ?? "Show less") : (labels?.showAll ?? "Show all")}
                    </TextAction>
                </dd>
            )}
        </div>
    );
}

export interface DetailListProps {
    children?: ReactNode;
    /** Accessible name of the list. */
    ariaLabel?: string;
    className?: string;
}

/** A definition list of `DetailRow`s, 8px apart. */
export function DetailList({ children, ariaLabel, className }: DetailListProps) {
    return (
        <dl data-yunui="detail-list" aria-label={ariaLabel} className={cn("m-0 flex flex-col gap-2", className)}>
            {children}
        </dl>
    );
}

export interface FigureProps {
    /** Caption above the value. */
    label: ReactNode;
    /** The reading. Mono, 14px, medium weight, tabular digits. */
    value: ReactNode;
    /** Unit after the value, 11px and tertiary (muted fails AA at this size), baseline-aligned. */
    unit?: ReactNode;
    /** A quiet line under the value. `""` or `null` keeps the line's height for a hint to come; left out, there is none. */
    hint?: ReactNode;
    className?: string;
}

/** A captioned number: caption above, value with a baseline-aligned unit below. */
export function Figure({ label, value, unit, hint, className }: FigureProps) {
    return (
        <div data-yunui="figure" className={cn("flex min-w-0 flex-col gap-0.5", className)}>
            <span className="text-ui leading-snug text-muted-foreground">{label}</span>
            <span className="flex items-baseline gap-1">
                <span className="font-mono text-sm font-medium leading-tight tabular-nums text-foreground">{value}</span>
                {unit != null ? <span className="yunui-fine-print text-2xs text-muted-foreground">{unit}</span> : null}
            </span>
            {hint !== undefined && <span data-yunui="figure-hint" className="yunui-fine-print min-h-[1lh] text-2xs leading-snug text-muted-foreground">{hint}</span>}
        </div>
    );
}
