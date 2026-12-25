import * as React from 'react';
import { ReactNode, HTMLAttributes } from 'react';

type SegmentTone = "accent" | "success" | "warning" | "error" | "info" | "neutral";
interface BarSegment {
    /** Segment magnitude, in the same unit as `total`. */
    value: number;
    /** Semantic color. Ignored when `color` is set. */
    tone?: SegmentTone;
    /** Explicit CSS color, overriding `tone`. */
    color?: string;
    /** Legend label and segment title (tooltip). */
    label?: ReactNode;
}
/** A marker drawn across the bar at `value` — a peak, a soft/hard limit. */
interface BarMark {
    /** Position, in the same unit as `total`. Clamped to the axis. */
    value: number;
    /** Tooltip, and the label in the legend row when `legend` is on. */
    label?: ReactNode;
    /** Semantic color of the tick; defaults to the foreground. */
    tone?: SegmentTone;
    /** Explicit CSS color, overriding `tone`. */
    color?: string;
}
interface SegmentedBarProps {
    /** The segments, drawn left → right. */
    segments: BarSegment[];
    /** Axis total. Defaults to the sum of segment values; the remainder shows as track. */
    total?: number;
    /**
     * Markers over the bar (peak, soft/hard limit). Drawn as thin ticks that
     * extend slightly past the track; purely decorative for assistive tech, so
     * put the meaning in `label` as well.
     */
    marks?: BarMark[];
    /** Bar thickness in px. */
    height?: number;
    /** Show a legend of segments with their values below the bar. */
    legend?: boolean;
    /** Format a segment value for the legend (e.g. bytes → "1.2 GB"). */
    formatValue?: (value: number) => ReactNode;
    /**
     * Accessible name for the whole graphic, e.g. "Storage used: 62%".
     * Without it the element is treated as decoration rather than being
     * announced as an anonymous image — an unnamed `role="img"` tells a screen
     * reader there is a picture here and nothing about it.
     */
    label?: string;
    /**
     * The bar stands for progress towards `total`: it is a `progressbar` named by `label`, announcing the share
     * that is filled. Without a legend or marks it is the bar alone, and `className` goes on it.
     */
    progressbar?: boolean;
    /** `progressbar`: the reading in words ("12,000 of 48,000 tokens"). */
    valueText?: string;
    className?: string;
    /** @internal Extra attributes of the bar, for `StackedProgress`. */
    barProps?: HTMLAttributes<HTMLDivElement> & {
        "data-yunui"?: string;
    };
}
/**
 * A proportional multi-segment bar. Give it segments and (optionally) a `total`;
 * each segment takes a slice of the width, with any leftover shown as track.
 */
declare function SegmentedBar({ segments, total, marks, height, legend, formatValue, label, progressbar, valueText, className, barProps, }: SegmentedBarProps): React.JSX.Element;

export { type BarMark as B, type SegmentTone as S, type BarSegment as a, SegmentedBar as b, type SegmentedBarProps as c };
