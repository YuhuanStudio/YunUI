import * as React$1 from 'react';
import { ReactNode } from 'react';

interface GroupState {
    hoverX: number | null;
    setHoverX: (x: number | null) => void;
    zoom: readonly [number, number] | null;
    setZoom: (z: readonly [number, number] | null) => void;
}
/** Read the group a chart belongs to (null outside a group). */
declare function useMetricGroup(): GroupState | null;
interface MetricChartGroupProps {
    children: ReactNode;
    /** Controlled hover time and zoom window; each is uncontrolled unless its callback is given. */
    hoverX?: number | null;
    onHoverXChange?: (x: number | null) => void;
    zoom?: readonly [number, number] | null;
    onZoomChange?: (z: readonly [number, number] | null) => void;
}
/** Charts inside share one crosshair time and one zoom window. */
declare function MetricChartGroup({ children, hoverX, onHoverXChange, zoom, onZoomChange }: MetricChartGroupProps): React$1.JSX.Element;

type SparklineTone = "accent" | "success" | "warning" | "error" | "info" | "neutral";
interface SparklineProps extends Omit<React.SVGProps<SVGSVGElement>, "color"> {
    /** The series to plot, oldest → newest. Fewer than 2 points renders nothing. */
    data: number[];
    /** Intrinsic viewBox width; the SVG still scales to its container. */
    width?: number;
    /** Intrinsic viewBox height. */
    height?: number;
    /** Semantic stroke color. Ignored when `color` is set. */
    tone?: SparklineTone;
    /** Explicit CSS color for the stroke (and area fill), overriding `tone`. */
    color?: string;
    /** Stroke width in viewBox units. */
    strokeWidth?: number;
    /** Fill the area under the line with a vertical gradient of the stroke color. */
    area?: boolean;
    /** Lower bound of the value axis. Defaults to 0 for non-negative data (so noise does not look like a canyon), else the data minimum. */
    min?: number;
    /** Upper bound of the value axis. Defaults to the data maximum. */
    max?: number;
    /**
     * Accessible name for the whole graphic, e.g. "Storage used: 62%".
     * Without it the element is treated as decoration rather than being
     * announced as an anonymous image — an unnamed `role="img"` tells a screen
     * reader there is a picture here and nothing about it.
     */
    label?: string;
    className?: string;
}
/**
 * A minimal inline line chart. Give it a rolling window of numbers and it draws
 * a smooth, container-width sparkline; set `area` for a gradient fill.
 */
declare function Sparkline({ data, width, height, tone, color, strokeWidth, area, min, max, label, className, ...props }: SparklineProps): React$1.JSX.Element;
interface SparklineTipProps extends SparklineProps {
    /** Reading shown for the sample under the pointer, e.g. `(v, i) => \`${v} ms\``. Required: a sparkline with a tooltip says what it reads. */
    readout: (value: number, index: number) => string;
}
/**
 * A sparkline you can read: the pointer (or focus + arrow keys) snaps to the nearest sample, ringed
 * in the surface color, and a small tooltip carries the value. Same geometry as {@link Sparkline}.
 */
declare function SparklineTip({ readout, className, label, data, width, height, strokeWidth, min, max, tone, color, ...rest }: SparklineTipProps): React$1.JSX.Element;

export { MetricChartGroup as M, SparklineTip as S, type MetricChartGroupProps as a, type SparklineTipProps as b, type SparklineTone as c, Sparkline as d, type SparklineProps as e, useMetricGroup as u };
