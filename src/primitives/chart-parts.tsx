"use client";

import { useLayoutEffect, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type ReactNode, type RefObject, type SVGProps } from "react";
import { cn } from "../lib/cn";
import { panelClass } from "./parts";
import { StateMessage } from "./state-message";

// =====================================================
// CHART PARTS
// What every chart and meter is made of: tone colours, the one track, axis text, grid line, tooltip,
// legend row and empty state. Not exported from the package.
// =====================================================

/** Semantic tone → design-token colour, for lines, arcs and fills. */
export const TONE_VAR = {
    accent: "var(--color-accent)",
    success: "var(--success)",
    warning: "var(--warning)",
    error: "var(--error)",
    info: "var(--info)",
    neutral: "var(--color-muted-foreground)",
} as const;

/** The unfilled part of every bar and ring. A translucent ink, so it shows on page, card and popover alike. */
export const trackClass = "bg-selected";
export const TRACK_VAR = "var(--color-selected)";

/** SVG axis text: 11px, muted, tabular. */
export const axisText: SVGProps<SVGTextElement> = { fontSize: 11, fill: "var(--chart-ink)", style: { fontVariantNumeric: "tabular-nums" } };

export function GridLine({ x1 = 0, x2, y, base }: { x1?: number; x2: number; y: number; base?: boolean }) {
    return <line x1={x1} x2={x2} y1={y} y2={y} stroke={base ? "var(--chart-axis)" : "var(--chart-grid)"} strokeWidth={1} shapeRendering="crispEdges" />;
}

/** The measured width of a chart's box; `fallback` until it has one. */
export function useWidth(ref: RefObject<HTMLElement | null>, fallback: number): number {
    const [width, setWidth] = useState(0);
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return;
        const measure = () => {
            const next = Math.floor(el.getBoundingClientRect().width);
            if (next > 0) setWidth(next);
        };
        measure();
        if (typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        return () => observer.disconnect();
    }, [ref]);
    return width || fallback;
}

/** Escape clears a reading only when there is one, and then no layer below sees it. */
export function consumeKey(event: KeyboardEvent) {
    event.preventDefault();
    event.stopPropagation();
}

/** The mark that keys a series: a short line (dashed for a dashed series), or a square for an area or slice. */
export function Swatch({ color, shape = "line", dashed, muted }: { color: string; shape?: "line" | "square"; dashed?: boolean; muted?: boolean }) {
    return (
        <span
            aria-hidden="true"
            data-swatch=""
            className={cn("inline-block shrink-0", shape === "line" ? cn("w-3 rounded-full", muted ? "h-0.5" : "h-[3px]") : "size-2 rounded-sm")}
            style={{ background: dashed ? `repeating-linear-gradient(90deg, ${color} 0 4px, transparent 4px 7px)` : color }}
        />
    );
}

/** Beside the point being read, on whichever side has more room, and never wider than that room. */
export function tooltipSide(x: number, width: number, gap = 12): CSSProperties {
    return x > width / 2
        ? { right: width - x + gap, maxWidth: Math.min(256, x - gap) }
        : { left: x + gap, maxWidth: Math.min(256, width - x - gap) };
}

export interface TipRow {
    key: string;
    mark?: ReactNode;
    label?: ReactNode;
    value: ReactNode;
    /** A second, quieter reading, before the value so values stay in one column. */
    note?: ReactNode;
    focus?: boolean;
}

export function ChartTooltip({ head, rows, foot, className, ...props }: Omit<HTMLAttributes<HTMLDivElement>, "title"> & { head?: ReactNode; rows: readonly TipRow[]; foot?: ReactNode }) {
    return (
        <div role="presentation" className={cn(panelClass, "pointer-events-none absolute w-max p-2 text-left text-xs", className)} {...props}>
            {head != null && <div className="mb-1 truncate text-muted-foreground">{head}</div>}
            {rows.map((row) => (
                <div key={row.key} data-chart-tip-row="" data-focus={row.focus || undefined} className="flex items-center gap-2">
                    {row.mark}
                    <span className={cn("min-w-0 flex-1 truncate", row.focus ? "text-foreground" : "text-muted-foreground")}>{row.label}</span>
                    {row.note != null && <span className="shrink-0 text-2xs text-muted-foreground tabular-nums">{row.note}</span>}
                    <span className="shrink-0 pl-1 text-right font-semibold tabular-nums">{row.value}</span>
                </div>
            ))}
            {foot != null && <div className="mt-1 border-t border-hairline pt-1 text-soft">{foot}</div>}
        </div>
    );
}

export interface LegendItem {
    key: string;
    label: ReactNode;
    mark: ReactNode;
    value?: ReactNode;
    /** Hidden series. */
    off?: boolean;
}

/** One legend row. With `onToggle` each entry is a button; without it, plain text. */
export function ChartLegend({ items, label, hint, onToggle, onPoint, className }: {
    items: readonly LegendItem[];
    label?: string;
    hint?: string;
    onToggle?: (key: string, additive: boolean) => void;
    /** Pointer or focus on an entry, `null` when it leaves. */
    onPoint?: (key: string | null) => void;
    className?: string;
}) {
    return (
        <div role={label ? "group" : undefined} aria-label={label} className={cn("flex min-w-0 flex-wrap items-center text-xs", onToggle ? "-mx-1.5 gap-x-1" : "gap-x-4 gap-y-1", className)}>
            {items.map((item) => {
                const content = (
                    <>
                        {item.mark}
                        {item.label != null && <span className="min-w-0 truncate">{item.label}</span>}
                        {item.value != null && <span className="yunui-legend-value font-medium tabular-nums text-soft">{item.value}</span>}
                    </>
                );
                return onToggle ? (
                    // not TextAction: a chart adds no transition of its own (its figure must stay still while data updates)
                    <button
                        key={item.key}
                        type="button"
                        aria-pressed={!item.off}
                        title={hint}
                        data-off={item.off || undefined}
                        className={cn("inline-flex h-6 max-w-full items-center gap-1.5 whitespace-nowrap rounded-full px-2 font-medium text-soft hover:bg-hover hover:text-foreground focus-ring", item.off && "opacity-50")}
                        onClick={(e) => onToggle(item.key, e.shiftKey || e.altKey || e.metaKey)}
                        onPointerEnter={() => onPoint?.(item.key)}
                        onPointerLeave={() => onPoint?.(null)}
                        onFocus={() => onPoint?.(item.key)}
                        onBlur={() => onPoint?.(null)}
                    >
                        {content}
                    </button>
                ) : (
                    <span key={item.key} className="flex max-w-full items-center gap-1.5 text-muted-foreground">{content}</span>
                );
            })}
        </div>
    );
}

/** No data, inside a chart's own room. */
export function ChartEmpty({ children, className, ...props }: Omit<HTMLAttributes<HTMLDivElement>, "title"> & { children: ReactNode }) {
    return <StateMessage size="panel" title={children} className={cn("h-full py-0", className)} {...props} />;
}
