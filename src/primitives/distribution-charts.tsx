"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { ChartEmpty, Swatch, TONE_VAR } from "./chart-parts";
import { ScrollFade } from "./scroll-fade";
import { linearTicks, niceMax } from "../lib/chart-math";

/** Semantic roles used by the distribution charts. */
export type ChartTone = "accent" | "success" | "warning" | "error" | "info" | "neutral";

/** One host-supplied chart value. `null` means unavailable, while `0` is data. */
export interface ChartDatum {
  id: string;
  label: string;
  value: number | null;
  tone?: ChartTone;
  /** Explicit CSS color for this datum, when a semantic tone is insufficient. */
  color?: string;
}

export interface BarChartProps {
  /** Values must be nonnegative; negative and non-finite values are shown as unavailable. */
  data: readonly ChartDatum[];
  ariaLabel: string;
  formatValue?: (value: number) => string;
  emptyLabel?: string;
  unavailableLabel?: string;
  height?: number;
  onSelect?: (datum: ChartDatum) => void;
  /**
   * `default` has a value axis and gives every bar up to 56 px (past that the bars
   * shrink and only every n-th prints its label). `compact` fits a small card: no
   * axis gutter, bars share the width, tighter gaps, smaller labels, 28 px label
   * slots — for a week of values in a dashboard tile or widget.
   */
  density?: "default" | "compact";
  /**
   * Draw the value axis (the maximum and `0` at the left edge, a rule). It reserves a 40 px
   * gutter, so a long formatted maximum ("1,234.56 MB") can collide with it; pass `false` when
   * every bar already carries its own value label. `compact` never draws it. @defaultValue true
   */
  axis?: boolean;
  className?: string;
}

export interface DonutChartProps extends Omit<BarChartProps, "height"> {
  /**
   * Color the slices as a single-hue ink ramp (strongest first) instead of one semantic tone per
   * datum. Explicit `color` values still win. Use when slice identity is carried by the legend.
   */
  monochrome?: boolean;
  center?: ReactNode;
  size?: number;
  /** `compact` tightens the legend for small surfaces (widgets, sidebars): smaller text, whole percents, no minimum width. */
  density?: "default" | "compact";
}

export interface HeatmapProps {
  rows: readonly string[];
  columns: readonly string[];
  data: readonly (readonly (number | null)[])[];
  ariaLabel: string;
  formatValue?: (value: number) => string;
  emptyLabel?: string;
  unavailableLabel?: string;
  tone?: ChartTone;
  onSelect?: (rowIndex: number, columnIndex: number) => void;
  /**
   * `table` (default) prints each value in its cell. `compact` draws small
   * square cells without text — a calendar-style activity map; the value is
   * read in the line below the grid on hover or focus.
   */
  density?: "table" | "compact";
  /**
   * Compact only: `alternate` prints every other row label (2nd, 4th…, like a
   * contribution graph's Mon / Wed / Fri) when the rows are too short for all of
   * them. Every cell and the readout keep their full row name.
   */
  rowLabels?: "all" | "alternate";
  /**
   * The line under the grid that reads the hovered / focused cell. `false` drops
   * it for a short card (each cell then carries its value as a tooltip; the
   * accessible names are unchanged). @defaultValue true
   */
  readout?: boolean;
  className?: string;
}

// The same tones as every other chart: `accent` is the ink, or the brand where one is set.
const TONE_COLOR: Record<ChartTone, string> = TONE_VAR;

const TONE_TEXT: Record<ChartTone, string> = {
  accent: "var(--color-accent-foreground)",
  success: "var(--success-on-solid-strong)",
  warning: "var(--warning-on-solid-strong)",
  error: "var(--danger-on-solid-strong)",
  info: "var(--info-on-solid-strong)",
  neutral: "var(--neutral-on-solid-strong)",
};

/** Ink ramp for monochrome charts: index 0 is the strongest step. */
const monoColor = (index: number) =>
  `color-mix(in srgb, var(--color-foreground) ${Math.max(16, 58 - index * 16)}%, transparent)`;

const valueText = (value: number, formatValue?: (value: number) => string) =>
  formatValue ? formatValue(value) : String(value);

/**
 * A slice with no tone of its own: the accent first, then neutral steps. Status colours are left to data that
 * states one.
 */
const sliceColor = (datum: ChartDatum, index: number) =>
  datum.color ?? (datum.tone ? TONE_COLOR[datum.tone] : index === 0 ? TONE_COLOR.accent : monoColor(index - 1));

/** Cuts the middle 64% out of the donut. */
const HOLE = "radial-gradient(closest-side, transparent calc(64% - 0.5px), black calc(64% + 0.5px))";

/** Width a bar column needs to carry its own value and label text. */
const BAR_SLOT_PX = 56;
/** Chart chrome beside the bars (axis gutter and padding). */
const BAR_GUTTER_PX = 56;
/** `compact` slots are narrower. */
const BAR_SLOT_COMPACT_PX = 28;

/** A label's width at 11px, near enough to choose a layout by: a Han or kana character is a full em. */
const textWidth = (text: string) => [...text].reduce((sum, c) => sum + (c.charCodeAt(0) > 0x2e7f ? 11 : 6), 0);

/**
 * A comparison of nonnegative values. Up to twelve categories whose names would not fit are drawn as rows
 * with the name in full; a longer series shrinks to the container (no sideways scroll) and only every n-th
 * bar prints its value and label. Every bar keeps its aria-label and title.
 */
export function BarChart({
  data,
  ariaLabel,
  formatValue,
  emptyLabel = "No data",
  unavailableLabel = "Unavailable",
  height = 240,
  onSelect,
  density = "default",
  axis = true,
  className,
}: BarChartProps) {
  const compact = density === "compact";
  const showAxis = axis && !compact;
  const values = data.map((datum) =>
    typeof datum.value === "number" && Number.isFinite(datum.value) && datum.value >= 0 ? datum.value : null,
  );
  const max = Math.max(0, ...values.filter((value): value is number => value !== null));
  const scroller = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    setWidth(el.clientWidth);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, [data.length === 0]);
  // Unmeasured (first paint, jsdom) keeps the roomy layout.
  const slot = compact ? BAR_SLOT_COMPACT_PX : BAR_SLOT_PX;
  const room = width > 0 ? Math.max(1, width - (showAxis ? BAR_GUTTER_PX : 0)) : Number.POSITIVE_INFINITY;
  const fits = data.length * slot <= room;
  const every = fits ? 1 : Math.max(1, Math.ceil((data.length * slot) / room));
  // A handful of named categories whose names would be cut or dropped lies down instead: one row each, the
  // name in full. A long series (days, buckets) stays upright and labels every n-th.
  const columnWidth = width > 0 ? room / Math.max(1, data.length) - 12 : Number.POSITIVE_INFINITY;
  const rows = !compact && data.length <= 12 && (!fits || data.some((datum) => textWidth(datum.label) > columnWidth * 2));

  if (data.length === 0) {
    return <div role="img" aria-label={ariaLabel} className={className} style={{ height }}><ChartEmpty>{emptyLabel}</ChartEmpty></div>;
  }

  // The axis is there to read a bar that carries no figure of its own.
  const figured = every === 1;
  const top = figured ? max : niceMax(max);
  const bar = (datum: ChartDatum, index: number) => {
    const value = values[index];
    const unavailable = value === null;
    const text = unavailable ? unavailableLabel : valueText(value, formatValue);
    return {
      value,
      unavailable,
      percent: value === null ? 0 : top > 0 ? (value / top) * 100 : 0,
      color: datum.color ?? TONE_COLOR[datum.tone ?? "accent"],
      text,
      props: {
        role: onSelect ? "button" : "img",
        "aria-label": `${datum.label}: ${text}`,
        "aria-disabled": onSelect ? unavailable || undefined : undefined,
        tabIndex: 0,
        title: `${datum.label}: ${text}`,
        onClick: (event: MouseEvent<HTMLDivElement>) => {
          if (unavailable) return;
          event.currentTarget.focus({ preventScroll: true });
          onSelect?.(datum);
        },
        onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
          if (onSelect && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            if (!unavailable) onSelect(datum);
          }
        },
      },
    };
  };

  if (rows) {
    return (
      <div role="group" aria-label={ariaLabel} className={cn("w-full", className)}>
        <div ref={scroller} data-fit="true" data-layout="rows" className="flex min-w-0 flex-col gap-2.5">
          {data.map((datum, index) => {
            const { unavailable, percent, color, text, props } = bar(datum, index);
            return (
              <div key={`${datum.id}:${index}`} className="min-w-0">
                <div className="flex items-baseline justify-between gap-3 pb-1 text-xs">
                  <span className="min-w-0 break-words text-soft">{datum.label}</span>
                  <span className="shrink-0 tabular-nums text-foreground">{text}</span>
                </div>
                <div
                  {...props}
                  className={cn("relative h-2 w-full rounded-full bg-selected focus-ring", onSelect && !unavailable && "hit-area cursor-pointer hover:opacity-80", onSelect && unavailable && "cursor-not-allowed")}
                >
                  {!unavailable && percent > 0 && <span aria-hidden className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${Math.max(percent, 1)}%`, backgroundColor: color }} />}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div role="group" aria-label={ariaLabel} className={cn("w-full", className)}>
      <div ref={scroller} data-fit={fits ? undefined : "true"} className={cn("relative min-w-0", fits ? "overflow-x-auto" : "overflow-x-hidden")} style={{ height }}>
        {/* the plot runs from 24px under the top to 24px above the bottom: the maximum and zero lines sit on it */}
        {showAxis && !figured && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-9 top-6 text-2xs tabular-nums text-muted-foreground">
            {linearTicks(0, top, 2).filter((tick) => tick > 0).map((tick) => (
              <span key={tick} className="absolute inset-x-0 border-t border-hairline" style={{ bottom: `${(tick / top) * 100}%` }}>
                <span className="absolute left-0 top-0 -translate-y-1/2 pr-1">{valueText(tick, formatValue)}</span>
              </span>
            ))}
            <span className="absolute bottom-0 left-0 translate-y-1/2 pr-1">0</span>
          </div>
        )}
        <span aria-hidden="true" className={cn("absolute inset-x-0 border-t border-border", compact ? "bottom-6" : "bottom-9")} />
        <div className={cn("flex h-full min-w-0 items-end", compact ? "gap-1.5" : cn("px-2", showAxis && !figured && "pl-10", fits ? "gap-3" : "gap-1"))}>
        {data.map((datum, index) => {
          const { value, unavailable, percent, color, text, props } = bar(datum, index);
          return (
            <div key={`${datum.id}:${index}`} className={cn("group flex h-full flex-1 flex-col items-center justify-end", compact ? "min-w-0" : fits ? "min-w-14" : "min-w-0")}>
              <div className="relative mt-6 flex min-h-0 w-full flex-1 items-end justify-center">
                {/* the figure stands on its own bar */}
                <span
                  className={cn("pointer-events-none absolute inset-x-0 mb-0.5 truncate text-center text-2xs tabular-nums text-foreground", index % every !== 0 && "invisible")}
                  style={{ bottom: unavailable ? "5%" : `${value === 0 ? 0 : Math.max(percent, 2)}%` }}
                >
                  {text}
                </span>
                <div
                  {...props}
                  className={cn(
                    "relative flex w-full max-w-12 justify-center rounded-t-md transition-[height,opacity] focus-ring",
                    unavailable ? "min-h-1 border border-dashed border-border bg-muted" : value === 0 ? "h-px" : "",
                    onSelect && !unavailable && "hit-area cursor-pointer hover:opacity-80",
                    onSelect && unavailable && "cursor-not-allowed",
                  )}
                  style={unavailable ? { height: "5%" } : { height: value === 0 ? "1px" : `${Math.max(percent, 2)}%`, backgroundColor: color }}
                />
              </div>
              {/* compact columns can be narrower than a three-letter weekday ("Wed"): the label may spill into the gap instead of being cut to "W…" */}
              <span className={cn("text-center text-2xs leading-4 tabular-nums text-muted-foreground", compact ? "h-6 whitespace-nowrap pt-1.5" : "h-9 max-w-28 line-clamp-2 break-words pt-1", index % every !== 0 && "invisible")}>{datum.label}</span>
            </div>
          );
        })}
        </div>
      </div>
    </div>
  );
}

/** A proportional ring with a textual legend; negative/non-finite values are unavailable. */
export function DonutChart({
  data,
  ariaLabel,
  formatValue,
  emptyLabel = "No data",
  unavailableLabel = "Unavailable",
  center,
  monochrome = false,
  size = 208,
  onSelect,
  density = "default",
  className,
}: DonutChartProps) {
  const compact = density === "compact";
  const values = data.map((datum) =>
    typeof datum.value === "number" && Number.isFinite(datum.value) && datum.value >= 0 ? datum.value : null,
  );
  const total = values.reduce<number>((sum, value) => sum + (value ?? 0), 0);
  const hasValidValues = values.some((value) => value !== null);
  let cursor = 0;
  const stops = data.flatMap((datum, index) => {
    const value = values[index];
    if (value === null || value <= 0 || total <= 0) return [];
    const start = (cursor / total) * 100;
    cursor += value;
    const end = (cursor / total) * 100;
    return [`${monochrome ? datum.color ?? monoColor(index) : sliceColor(datum, index)} ${start}% ${end}%`];
  });
  const ring = total > 0
    ? `conic-gradient(${stops.join(", ")})`
    : "conic-gradient(var(--border) 0% 100%)";

  return (
    <figure role="group" aria-label={ariaLabel} className={cn("flex min-w-0 flex-wrap items-center justify-center", compact ? "gap-3" : "gap-6", className)}>
      <div className="relative shrink-0" style={{ width: `min(${size}px, 100%)`, aspectRatio: "1 / 1" }} aria-hidden="true">
        {/* the hole is cut out of the ring, so whatever the chart stands on shows through */}
        <div className="absolute inset-0 rounded-full" style={{ background: ring, mask: HOLE, WebkitMask: HOLE }} />
        <div className={cn("absolute inset-[18%] flex items-center justify-center overflow-hidden rounded-full px-2 text-center font-medium tabular-nums", compact ? "text-xs" : "text-sm")}>
          {center ?? (hasValidValues ? valueText(total, formatValue) : emptyLabel)}
        </div>
      </div>
      <ul className={cn("m-0 grid flex-1 list-none p-0", compact ? "min-w-0 gap-0.5" : "min-w-44 gap-2")}>
        {data.length === 0 ? <li><ChartEmpty>{emptyLabel}</ChartEmpty></li> : data.map((datum, index) => {
          const value = values[index];
          const available = value !== null;
          const percent = available && total > 0 ? (value / total) * 100 : null;
          const content = <>
            <Swatch shape="square" color={!available ? "var(--color-border)" : monochrome ? datum.color ?? monoColor(index) : sliceColor(datum, index)} />
            <span className="min-w-0 flex-1 truncate">{datum.label}</span>
            <span className="shrink-0 text-muted-foreground tabular-nums">{available ? valueText(value, formatValue) : unavailableLabel}</span>
            <span className={cn("shrink-0 text-right text-muted-foreground tabular-nums", compact ? "w-8" : "w-12")}>{percent === null ? "—" : `${percent.toFixed(compact ? 0 : 1)}%`}</span>
          </>;
          return <li key={`${datum.id}:${index}`}>
            {onSelect ? (
              <button type="button" disabled={!available} className={cn("dropdown-item w-full gap-2 text-left focus-ring-inset disabled:cursor-default", compact && "min-h-6 py-0.5 text-xs")} onClick={(event) => { event.currentTarget.focus({ preventScroll: true }); onSelect(datum); }}>
                {content}
              </button>
            ) : <div className={cn("flex items-center gap-2", compact ? "px-1 py-0.5 text-xs" : "py-1 pl-(--row-x) pr-(--row-x) text-ui")}>{content}</div>}
          </li>;
        })}
      </ul>
    </figure>
  );
}

/** A semantic grid for comparing signed or unsigned values across named rows/columns. */
export function Heatmap({
  rows,
  columns,
  data,
  ariaLabel,
  formatValue,
  emptyLabel = "No data",
  unavailableLabel = "Unavailable",
  tone = "accent",
  onSelect,
  density = "table",
  rowLabels = "all",
  readout: showReadout = true,
  className,
}: HeatmapProps) {
  const [active, setActive] = useState({ row: 0, column: 0 });
  const [hovered, setHovered] = useState<{ row: number; column: number } | null>(null);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const color = TONE_COLOR[tone];
  const values = useMemo(() => rows.flatMap((_, rowIndex) => columns.map((_, columnIndex) => {
    const value = data[rowIndex]?.[columnIndex];
    return typeof value === "number" && Number.isFinite(value) ? value : null;
  })), [rows, columns, data]);
  const maxMagnitude = Math.max(0, ...values.filter((value): value is number => value !== null).map(Math.abs));
  const hasCells = rows.length > 0 && columns.length > 0;
  const rowCount = rows.length;
  const columnCount = columns.length;
  const readout = hovered ?? active;
  const activeRow = Math.min(active.row, Math.max(rowCount - 1, 0));
  const activeColumn = Math.min(active.column, Math.max(columnCount - 1, 0));
  const compact = density === "compact";
  // compact cells are narrower than a date label: label every few columns
  const labelEvery = compact ? Math.max(1, Math.ceil(columnCount / 6)) : 1;

  useEffect(() => {
    setActive({ row: 0, column: 0 });
    setHovered(null);
  }, [rowCount, columnCount]);

  // Which ink can be read on a cell depends on its fill blended into what it stands on, which only the
  // browser knows: paint both on one canvas pixel and take black or white, whichever has more contrast.
  const gridRef = useRef<HTMLDivElement>(null);
  const [inks, setInks] = useState<ReadonlyArray<string | undefined>>([]);
  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid || compact || typeof CanvasRenderingContext2D === "undefined") return;
    const pick = () => {
      const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      if (!context) return;
      let surface = "white";
      for (let el: HTMLElement | null = grid; el; el = el.parentElement) {
        const background = getComputedStyle(el).backgroundColor;
        if (background && background !== "transparent" && !/(, 0\)|\/ 0\))$/.test(background)) {
          surface = background;
          break;
        }
      }
      const next = refs.current.map((cell) => {
        if (!cell?.style.backgroundColor) return undefined;
        context.fillStyle = surface;
        context.fillRect(0, 0, 1, 1);
        context.fillStyle = getComputedStyle(cell).backgroundColor;
        context.fillRect(0, 0, 1, 1);
        const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map((channel) => {
          const c = channel / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        // 0.179 is where black and white give the same contrast
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! > 0.179 ? "black" : "white";
      });
      setInks(next);
    };
    pick();
    if (typeof MutationObserver === "undefined") return;
    // a theme or brand change repaints the fills
    const observer = new MutationObserver(pick);
    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, [compact, tone, values]);

  const focusCell = (row: number, column: number) => {
    const next = { row: Math.max(0, Math.min(rowCount - 1, row)), column: Math.max(0, Math.min(columnCount - 1, column)) };
    setActive(next);
    refs.current[next.row * columnCount + next.column]?.focus();
  };

  const moveFocus = (event: KeyboardEvent<HTMLButtonElement>, row: number, column: number) => {
    let nextRow = row;
    let nextColumn = column;
    if (event.key === "ArrowUp") nextRow--;
    else if (event.key === "ArrowDown") nextRow++;
    else if (event.key === "ArrowLeft") nextColumn--;
    else if (event.key === "ArrowRight") nextColumn++;
    else if (event.key === "Home") nextColumn = 0;
    else if (event.key === "End") nextColumn = columnCount - 1;
    else return;
    event.preventDefault();
    focusCell(nextRow, nextColumn);
  };

  if (!hasCells) return <div role="img" aria-label={ariaLabel} className={className}><ChartEmpty>{emptyLabel}</ChartEmpty></div>;

  return (
    <div className={cn("min-w-0", className)}>
      {/* one grid for the whole table (rows are display:contents), so every column
          lines up — separate per-row grids sized their 1fr tracks independently */}
      <div className={cn("max-w-full", !compact && "overflow-hidden rounded-2xl border border-border bg-card")}>
       <ScrollFade axis="x" depth={32} className="max-w-full overflow-y-hidden">
        <div
          ref={gridRef}
          role="grid"
          aria-label={ariaLabel}
          className={cn("grid", compact ? "w-full gap-[3px]" : "w-max min-w-full")}
          style={{ gridTemplateColumns: compact ? `auto repeat(${columnCount}, minmax(0.625rem, 1fr))` : `minmax(4rem,auto) repeat(${columnCount}, minmax(3.25rem, 1fr))` }}
        >
          <div role="row" className="contents">
            <span role="columnheader" className={cn(compact ? "" : "sticky left-0 z-10 border-b border-hairline bg-card p-2")} />
            {columns.map((column, index) => (
              <span
                key={`${column}:${index}`}
                role="columnheader"
                aria-label={column}
                className={cn(
                  "text-2xs font-medium tabular-nums text-muted-foreground",
                  compact ? "overflow-visible pb-1 leading-none whitespace-nowrap" : "border-b border-hairline p-2 text-center",
                )}
              >
                {/* a label overflows to the right: none on the last column or two, where it would run off the card */}
                {compact && (index % labelEvery !== 0 || (index > 0 && columnCount - index < 3)) ? "" : column}
              </span>
            ))}
          </div>
          {rows.map((row, rowIndex) => <div key={`${row}:${rowIndex}`} role="row" className="contents">
            <span role="rowheader" className={cn("flex items-center text-2xs font-medium text-muted-foreground", !compact && "sticky left-0 z-10 bg-card", compact ? "pr-1.5 leading-none" : "px-2 py-1", !compact && rowIndex < rowCount - 1 && "border-b border-hairline")}>{compact && rowLabels === "alternate" && rowIndex % 2 === 0 ? <span className="sr-only">{row}</span> : row}</span>
            {columns.map((column, columnIndex) => {
              const index = rowIndex * columnCount + columnIndex;
              const value = values[index];
              const unavailable = value === null;
              const label = `${row}, ${column}: ${unavailable ? unavailableLabel : valueText(value, formatValue)}`;
              const opacity = unavailable || maxMagnitude === 0 ? 0 : Math.max(0.12, Math.abs(value) / maxMagnitude);
              const empty = !unavailable && value === 0;
              return <div key={`${rowIndex}:${columnIndex}`} className={cn("group relative", !compact && "p-1", !compact && rowIndex < rowCount - 1 && "border-b border-hairline")}>
                <button
                  ref={(node) => { refs.current[index] = node; }}
                  type="button"
                  role="gridcell"
                  aria-label={label}
                  tabIndex={activeRow === rowIndex && activeColumn === columnIndex ? 0 : -1}
                  onFocus={() => setActive({ row: rowIndex, column: columnIndex })}
                  onMouseEnter={() => setHovered({ row: rowIndex, column: columnIndex })}
                  onMouseLeave={() => setHovered(null)}
                  onClick={(event) => {
                    event.currentTarget.focus({ preventScroll: true });
                    setActive({ row: rowIndex, column: columnIndex });
                    onSelect?.(rowIndex, columnIndex);
                  }}
                  onKeyDown={(event) => moveFocus(event, rowIndex, columnIndex)}
                  className={cn(
                    "relative flex w-full items-center justify-center focus-visible:z-20 focus-ring",
                    compact
                      ? cn("aspect-square rounded-sm transition-[box-shadow] hover:ring-1 hover:ring-foreground/50", unavailable ? "border border-dashed border-hairline" : empty && "bg-muted")
                      : cn("h-9 min-w-12 rounded-md border border-hairline text-xs tabular-nums", unavailable ? "border-dashed bg-muted text-muted-foreground" : "hover:border-foreground/60"),
                  )}
                  style={unavailable || (compact && empty) ? undefined : { backgroundColor: `color-mix(in srgb, ${color} ${opacity * 100}%, transparent)`, color: inks[index] ?? (opacity >= 0.72 ? TONE_TEXT[tone] : "var(--color-foreground)") }}
                  title={compact && showReadout ? undefined : label}
                >
                  {!compact && <span className="max-w-full truncate px-1">{unavailable ? unavailableLabel : valueText(value, formatValue)}</span>}
                </button>
              </div>;
            })}
          </div>)}
        </div>
       </ScrollFade>
      </div>
      {showReadout && (() => {
        const row = rows[readout.row];
        const column = columns[readout.column];
        const value = data[readout.row]?.[readout.column];
        if (row === undefined || column === undefined) return null;
        const available = typeof value === "number" && Number.isFinite(value);
        return <p aria-live="off" className="mt-2 break-words text-xs text-muted-foreground">{row} · {column}: {available ? valueText(value, formatValue) : unavailableLabel}</p>;
      })()}
    </div>
  );
}
