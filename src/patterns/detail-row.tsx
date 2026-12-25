"use client";

import { type CSSProperties, type ReactNode } from "react";
import { cn } from "../lib/cn";

// =====================================================
// DETAIL ROW / DETAIL LIST / FIGURE
// Ported in spirit from YunDesign's `YunDetailRow` and YunAudio's `figure(...)`. A row is a
// quiet caption on the left and a right-aligned mono value; the value is bounded to a few
// lines with tail truncation and its full text stays available in the tooltip. A figure is
// the same idea stacked: caption above, value with a baseline-aligned unit.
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
    /** Value on the right, right-aligned. */
    value: ReactNode;
    /** Colors the value; neutral uses the primary text color. Hue stays reserved for status. */
    tone?: DetailTone;
    /** Set the value in the monospaced face with tabular digits. Default true. */
    mono?: boolean;
    /** Maximum lines of the value before tail truncation. Default 3. */
    maxLines?: number;
    /** Tooltip with the full text. Defaults to the value when it is a string or number. */
    title?: string;
    className?: string;
}

/** One caption/value line. Use inside `DetailList`. */
export function DetailRow({ label, value, tone = "neutral", mono = true, maxLines = 3, title, className }: DetailRowProps) {
    const fullText = title ?? (typeof value === "string" || typeof value === "number" ? String(value) : undefined);
    return (
        <div data-yunui="detail-row" data-tone={tone} className={cn("flex items-baseline gap-3", className)}>
            <dt title={typeof label === "string" ? label : undefined} className="max-w-[60%] shrink-0 truncate text-ui leading-snug text-muted-foreground">{label}</dt>
            <dd
                title={fullText}
                className={cn(
                    "yunui-fine-print m-0 min-w-0 flex-1 [overflow-wrap:anywhere] text-right text-2xs leading-snug text-foreground",
                    mono && "font-mono font-medium tabular-nums"
                )}
                style={{ ...clampStyle(maxLines), color: TONE_COLOR[tone] }}
            >
                {value}
            </dd>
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
    className?: string;
}

/** A captioned number: caption above, value with a baseline-aligned unit below. */
export function Figure({ label, value, unit, className }: FigureProps) {
    return (
        <div data-yunui="figure" className={cn("flex min-w-0 flex-col gap-0.5", className)}>
            <span className="text-ui leading-snug text-muted-foreground">{label}</span>
            <span className="flex items-baseline gap-1">
                <span className="font-mono text-sm font-medium leading-tight tabular-nums text-foreground">{value}</span>
                {unit != null ? <span className="yunui-fine-print text-2xs text-muted-foreground">{unit}</span> : null}
            </span>
        </div>
    );
}
