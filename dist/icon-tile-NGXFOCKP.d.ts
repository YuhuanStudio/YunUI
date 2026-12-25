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
    className?: string;
}
/**
 * A proportional multi-segment bar. Give it segments and (optionally) a `total`;
 * each segment takes a slice of the width, with any leftover shown as track.
 */
declare function SegmentedBar({ segments, total, marks, height, legend, formatValue, label, className, }: SegmentedBarProps): React.JSX.Element;

interface IconTileProps extends HTMLAttributes<HTMLSpanElement> {
    /** Any icon: a `BRAND_ICONS` mark, a lucide glyph, an `<img>`, an initial. */
    children?: ReactNode;
    /** Tile edge in px, or a step: `md` (36 px, a section header) or `sm` (28 px, a table or list row). @defaultValue 36 */
    size?: number | "sm" | "md";
    /** `rounded` is a soft square, `circle` a round tile. @defaultValue "rounded" */
    shape?: "rounded" | "circle";
    /** Draw a hairline border around the tile. @defaultValue false */
    bordered?: boolean;
    /** Accessible name; omit when the tile sits next to a visible label. */
    label?: string;
}
/**
 * YunUI's icon tile: a quiet square (or circle) that holds one glyph, brand mark or initial,
 * sized so the icon sits at about half the tile. The leading slot of a section header, a table
 * entity cell or a list row. Pass `label` when the glyph alone carries meaning.
 */
declare function IconTile({ children, size, shape, bordered, className, label, style, ...rest }: IconTileProps): React.JSX.Element;

export { type BarMark as B, IconTile as I, type SegmentTone as S, type IconTileProps as a, type BarSegment as b, SegmentedBar as c, type SegmentedBarProps as d };
