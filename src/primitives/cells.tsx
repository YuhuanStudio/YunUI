"use client";

import * as React from "react";
import { cn } from "../lib/cn";

// Amounts drawn in small squares: YunUI's own way to show a quantity (StepSlider, AgentLoading). Not exported from the
// package. One path a part, so a field of 400 squares is a handful of elements.

export interface CellPart {
    id: string;
    value: number;
    /** 0-1, how much ink. */
    ink: number;
    color?: string;
    /** Outlined, not filled: held back rather than used. */
    hollow?: boolean;
}

const PITCH = 10;
const SIZE = 8;

/** Inks from first to last: strong enough apart that neighbours differ. */
export const cellInk = (i: number) => [0.92, 0.58, 0.76, 0.42, 0.66, 0.3, 0.5, 0.24][i % 8];

/** How many squares each part gets. Anything above nothing gets one; the largest gives them up. */
export function shareCells(parts: readonly { value: number }[], total: number, cells: number): number[] {
    const whole = total > 0 ? total : 1;
    const exact = parts.map((p) => (Math.max(0, p.value) / whole) * cells);
    const out = exact.map((n) => (n > 0 ? Math.max(1, Math.round(n)) : 0));
    for (let extra = out.reduce((a, n) => a + n, 0) - cells; extra > 0; extra--) out[out.indexOf(Math.max(...out))]--;
    return out;
}

const square = (x: number, y: number, inset = 0) => {
    const a = SIZE - inset * 2;
    const r = 1.5;
    return `M${x + inset + r} ${y + inset}h${a - 2 * r}q${r} 0 ${r} ${r}v${a - 2 * r}q0 ${r} ${-r} ${r}h${-(a - 2 * r)}q${-r} 0 ${-r} ${-r}v${-(a - 2 * r)}q0 ${-r} ${r} ${-r}z`;
};

/** Squares that fit the width: they keep their size, and a wider field has more of them. */
export function useCellColumns(ref: React.RefObject<HTMLElement | null>, initial: number, pitch = PITCH) {
    const [cols, setCols] = React.useState(initial);
    React.useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return;
        const read = () => {
            const w = el.clientWidth;
            if (w > 0) setCols(Math.max(4, Math.floor((w + pitch - SIZE) / pitch)));
        };
        read();
        if (typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(read);
        observer.observe(el);
        return () => observer.disconnect();
    }, [ref, pitch]);
    return cols;
}

export interface CellFieldProps {
    /** From the start of the field. */
    parts: readonly CellPart[];
    /** At the far end of the field. */
    tail?: readonly CellPart[];
    total: number;
    rows: number;
    /** The part pointed at; the others step back. */
    active?: string | null;
    onActive?: (id: string | null) => void;
    label: string;
    className?: string;
}

/** A field that fills column by column. */
export function CellField({ parts, tail = [], total, rows, active, onActive, label, className }: CellFieldProps) {
    const ref = React.useRef<HTMLDivElement>(null);
    const cols = useCellColumns(ref, 28);
    const count = cols * rows;
    const shares = shareCells([...parts, ...tail], total, count);
    const place = (i: number) => [Math.floor(i / rows) * PITCH, (i % rows) * PITCH] as const;
    const draw = (from: number, n: number, hollow?: boolean) => Array.from({ length: n }, (_, i) => square(...place(from + i), hollow ? 0.5 : 0)).join("");
    let at = 0;
    const drawn = parts.map((p, i) => ({ p, from: (at += shares[i]) - shares[i], n: shares[i] }));
    let end = count;
    const held = tail.map((p, i) => ({ p, n: shares[parts.length + i] })).map(({ p, n }) => ({ p, from: (end -= n), n }));
    const w = cols * PITCH - (PITCH - SIZE);
    const h = rows * PITCH - (PITCH - SIZE);
    return (
        <div ref={ref} className={cn("min-w-0", className)}>
            <svg role="img" aria-label={label} data-yunui="cell-field" viewBox={`0 0 ${w} ${h}`} className="yunui-cells block h-auto w-full" onPointerLeave={() => onActive?.(null)}>
                <path d={draw(at, Math.max(0, end - at))} fill="var(--cell-ink)" opacity={0.07} />
                {[...drawn, ...held].map(({ p, from, n }) => n > 0 && (
                    <path
                        key={p.id}
                        data-part={p.id}
                        d={draw(from, n, p.hollow)}
                        fill={p.hollow ? "transparent" : p.color ?? "var(--cell-ink)"}
                        stroke={p.hollow ? "var(--cell-ink)" : undefined}
                        opacity={active && active !== p.id ? p.ink * 0.25 : active === p.id ? 1 : p.ink}
                        onPointerEnter={onActive && (() => onActive(p.id))}
                    />
                ))}
            </svg>
        </div>
    );
}

export interface CellColumn {
    id: string;
    /** Bottom up. */
    parts: readonly CellPart[];
}

/** Columns of squares, one a step in time, to one scale. */
export function CellColumns({ columns, max, rows, active, onActive, label, className }: { columns: readonly CellColumn[]; max: number; rows: number; active?: string | null; onActive?: (id: string | null) => void; label: string; className?: string }) {
    const ref = React.useRef<HTMLDivElement>(null);
    const cols = useCellColumns(ref, 40);
    const n = Math.max(1, columns.length);
    const wide = Math.min(4, Math.max(1, Math.floor(cols / n) - 1));
    const w = cols * PITCH - (PITCH - SIZE);
    // The last column ends at the edge; the room left over goes between them.
    const step = n > 1 ? (cols - wide) / (n - 1) : cols;
    const h = rows * PITCH - (PITCH - SIZE);
    return (
        <div ref={ref} className={cn("min-w-0", className)}>
            <svg role="img" aria-label={label} data-yunui="cell-columns" viewBox={`0 0 ${w} ${h}`} className="yunui-cells block h-auto w-full" onPointerLeave={() => onActive?.(null)}>
                {columns.map((column, c) => {
                    const sum = column.parts.reduce((a, p) => a + Math.max(0, p.value), 0);
                    const tall = sum > 0 ? Math.max(1, Math.round((sum / Math.max(1, max)) * rows)) : 0;
                    const shares = shareCells(column.parts, sum, tall * wide);
                    const x0 = c * step * PITCH;
                    const cell = (i: number) => square(x0 + (i % wide) * PITCH, h - SIZE - Math.floor(i / wide) * PITCH);
                    let at = 0;
                    const dim = active != null && active !== column.id;
                    return (
                        <g key={column.id} data-column={column.id} opacity={dim ? 0.35 : 1} onPointerEnter={onActive && (() => onActive(column.id))}>
                            <rect x={x0 - 1} y={0} width={step * PITCH} height={h} fill="transparent" />
                            <path d={Array.from({ length: rows * wide - tall * wide }, (_, i) => cell(tall * wide + i)).join("")} fill="var(--cell-ink)" opacity={0.05} />
                            {column.parts.map((p, i) => {
                                const from = (at += shares[i]) - shares[i];
                                return shares[i] > 0 && <path key={p.id} d={Array.from({ length: shares[i] }, (_, k) => cell(from + k)).join("")} fill={p.color ?? "var(--cell-ink)"} opacity={p.ink} />;
                            })}
                        </g>
                    );
                })}
            </svg>
        </div>
    );
}

/** One square in a part's ink, in front of its name. */
export function CellMark({ ink, color, hollow, className }: { ink: number; color?: string; hollow?: boolean; className?: string }) {
    return (
        <span
            aria-hidden="true"
            className={cn("size-2 shrink-0 rounded-[2px]", className)}
            style={hollow ? { boxShadow: "inset 0 0 0 1px var(--cell-ink)", opacity: ink } : { background: color ?? "var(--cell-ink)", opacity: ink }}
        />
    );
}

/** Nine squares that fill with an amount: the size of a glyph. */
export function CellGlyph({ percent, className }: { percent: number; className?: string }) {
    // Anything at all lights the first square: nine faint ones read as an app launcher.
    const share = Math.max(0, Math.min(100, percent));
    const full = share > 0 ? Math.max(1, (share / 100) * 9) : 0;
    return (
        <svg aria-hidden="true" viewBox="0 0 14 14" className={cn("size-3.5", className)} fill="currentColor">
            {Array.from({ length: 9 }, (_, i) => {
                // bottom row first, left to right
                const on = Math.max(0, Math.min(1, full - i));
                return <rect key={i} x={(i % 3) * 5} y={(2 - Math.floor(i / 3)) * 5} width={4} height={4} rx={1} opacity={0.22 + on * 0.78} />;
            })}
        </svg>
    );
}
