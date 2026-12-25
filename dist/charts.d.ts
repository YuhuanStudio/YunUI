import * as React from 'react';
export { M as MetricChartGroup, a as MetricChartGroupProps, S as SparklineTip, b as SparklineTipProps, u as useMetricGroup } from './sparkline-BhWXaztC.js';

interface MetricPoint {
    /** Numeric x (epoch milliseconds for time charts). */
    x: number;
    /** null / undefined / non-finite values are gaps, never zeroes. */
    values: Readonly<Record<string, number | null | undefined>>;
}
interface MetricSeries {
    key: string;
    label: string;
    /** CSS color. Defaults to the next --chart-N slot in series order. */
    color?: string;
    /** De-emphasis: gray, thinner (context series; one hue + gray is the emphasis form). */
    muted?: boolean;
    dashed?: boolean;
    /** Keys of values holding the min / max of the samples a row aggregates: drawn as a faint band. */
    band?: {
        lo: string;
        hi: string;
    };
    /** Opt out of EMA smoothing (counts, steps). */
    raw?: boolean;
}
interface MetricMarker {
    x: number;
    label: string;
    kind?: "restart" | "away" | "switch" | "event";
}
interface MetricBand {
    /** Y-range of the band, in value units. */
    from: number;
    to: number;
    tone: "warning" | "error" | "info";
    label?: string;
}
interface MetricChartLabels {
    legend: string;
    reset: string;
    expand: string;
    smooth: string;
    logScale: string;
    linearScale: string;
    zoomHint: string;
    empty: string;
    collecting: (have: number, need: number) => string;
    missing: string;
    raw: string;
    noData: string;
    keyboardHint: string;
    isolateHint: string;
    zoomed: string;
    close: string;
}
interface MetricChartProps {
    data: readonly MetricPoint[];
    series: readonly MetricSeries[];
    ariaLabel: string;
    height?: number;
    /** Axis tick labels. */
    formatX?: (x: number) => string;
    /** Tooltip header (defaults to formatX). */
    formatXFull?: (x: number) => string;
    formatY?: (y: number) => string;
    /** Break a line where two neighbouring samples are further apart than this (x units). */
    maxGap?: number;
    /** Fixed x window `[min, max]` (a live chart). */
    xDomain?: readonly [number, number];
    /** Slide the drawn series with the clock between samples (needs `xDomain` = the live window). */
    live?: boolean;
    /** Explicit absolute x ticks; default are round times. */
    xTicks?: readonly number[];
    /** Hold the value axis at least this high (a host with hysteresis passes its stable maximum). */
    yMax?: number;
    /** Controlled value-axis scale and its change callback. Without them the tool keeps its own state. */
    scale?: "linear" | "log";
    onScaleChange?: (scale: "linear" | "log") => void;
    /** EMA weight of the history in [0, 1). The toolbar toggles between 0 and this value when `tools.smooth`. */
    smoothing?: number;
    /** Start with smoothing on. */
    smoothed?: boolean;
    markers?: readonly MetricMarker[];
    bands?: readonly MetricBand[];
    tools?: {
        smooth?: boolean;
        log?: boolean;
        expand?: boolean;
    };
    /** Title of the expanded view (defaults to ariaLabel). */
    expandTitle?: string;
    /** Wash under the line. Default: on when exactly one series is shown. */
    area?: boolean;
    /** Below this many samples draw dots only and say so. */
    minSamples?: number;
    /** Show the legend (default: when there are two or more series). */
    showLegend?: boolean;
    labels?: Partial<MetricChartLabels>;
    className?: string;
}
/** The analytics line chart (see the file header). */
declare function MetricChart(props: MetricChartProps): React.JSX.Element;

interface ColumnDatum {
    id: string;
    label: string;
    value: number;
    /** Longer label for the tooltip header (defaults to `label`). */
    title?: string;
}
interface ColumnMarker {
    /** The column the marker sits on. */
    id: string;
    label: string;
}
interface ColumnChartProps {
    data: readonly ColumnDatum[];
    ariaLabel: string;
    height?: number;
    /** Tooltip and max-label value format. */
    formatValue?: (v: number) => string;
    /** Tooltip caption after the value (for example "requests"). */
    unit?: string;
    /** CSS color of the columns (default slot 1). */
    color?: string;
    markers?: readonly ColumnMarker[];
    /** Shown when `data` is empty. @defaultValue "No data" */
    emptyLabel?: string;
    className?: string;
}
/** Thin columns with a hover tooltip (see the file header). */
declare function ColumnChart({ data, ariaLabel, height, formatValue, unit, color, markers, emptyLabel, className }: ColumnChartProps): React.JSX.Element;

/**
 * Exponential moving average, the way Weights & Biases smooths a noisy run: `smoothing` in [0, 1)
 * is the weight of the history (0 = raw). The average restarts after every gap (a null) and is
 * debiased, so the first samples after a gap are not dragged toward zero. Gaps stay gaps.
 */
declare function ema(values: readonly (number | null | undefined)[], smoothing: number): (number | null)[];
/** Round linear ticks covering [min, max] with about `count` marks. The last tick is >= max. */
declare function linearTicks(min: number, max: number, count?: number): number[];
/** Smallest nice maximum (1, 2, 2.5, 5, 10 x 10^k) that is at least `value`. */
declare function niceMax(value: number): number;
/** Decade ticks for a log axis: 1, 2, 5 per decade inside [min, max] (both > 0), thinned to `count`. */
declare function logTicks(min: number, max: number, count?: number): number[];
/** Absolute round times (epoch ms) in [from, to], about `count` of them: a tick stays the same tick while the window slides. */
declare function timeTicks(from: number, to: number, count?: number): number[];
/** 1.2K / 3.4M style label for axis ticks and tight places; exact below 1000. */
declare function compact(v: number): string;

export { ColumnChart, type ColumnChartProps, type ColumnDatum, type ColumnMarker, type MetricBand, MetricChart, type MetricChartLabels, type MetricChartProps, type MetricMarker, type MetricPoint, type MetricSeries, compact as compactNumber, ema, linearTicks, logTicks, niceMax, timeTicks };
