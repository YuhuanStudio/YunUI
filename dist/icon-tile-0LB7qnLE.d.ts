import * as React from 'react';
import { HTMLAttributes, ReactNode } from 'react';

type WeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;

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

export { IconTile as I, type WeekStart as W, type IconTileProps as a };
