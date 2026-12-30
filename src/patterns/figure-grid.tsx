"use client";

import type { CSSProperties, HTMLAttributes } from "react";
import { cn } from "../lib/cn";

// =====================================================
// FIGURE GRID
// `Figure`s side by side, as many as the grid's own width takes. Each one borrows the three rows of the grid
// (caption, value, hint), so values stand on one line although a caption beside them wraps, and a row keeps room
// for a hint when any of its figures has one. All in CSS: nothing is measured, and a server draws the same.
// =====================================================

export interface FigureGridProps extends HTMLAttributes<HTMLDivElement> {
    /** The narrowest a column gets, in px. Two columns stay even where they are narrower than this. @defaultValue 144 */
    min?: number;
    /** The most columns, from 2 to 6. @defaultValue 6 */
    max?: 2 | 3 | 4 | 5 | 6;
    /** A hairline between columns, with no boxes. @defaultValue false */
    dividers?: boolean;
}

const EACH = "[&>[data-yunui=figure]]:row-span-3 [&>[data-yunui=figure]]:grid [&>[data-yunui=figure]]:grid-rows-subgrid [&>[data-yunui=figure]]:content-start [&>[data-yunui=figure]]:pb-4";
// the line of a column stands in the room before it; the first column's falls outside the box, which clips it
const RULED = "-ms-4 [&>[data-yunui=figure]]:relative [&>[data-yunui=figure]]:ps-4 [&>[data-yunui=figure]]:pe-4 [&>[data-yunui=figure]]:before:absolute [&>[data-yunui=figure]]:before:start-0 [&>[data-yunui=figure]]:before:top-0 [&>[data-yunui=figure]]:before:bottom-4 [&>[data-yunui=figure]]:before:w-px [&>[data-yunui=figure]]:before:bg-hairline";

/** `Figure`s in an even grid. Put only `Figure`s in it. */
export function FigureGrid({ min = 144, max = 6, dividers = false, className, style, children, ...props }: FigureGridProps) {
    const gap = dividers ? "0px" : "1rem";
    // never more than `max` across, never fewer than two
    const column = `max(min(${min}px, calc(50% - ${gap} / 2)), calc((100% - ${max - 1} * ${gap}) / ${max}))`;
    return (
        <div {...props} data-yunui="figure-grid" className={cn("min-w-0 overflow-x-clip", className)} style={style}>
            <div
                className={cn("-mb-4 grid", EACH, dividers ? RULED : "gap-x-4")}
                style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${column}, 1fr))` } as CSSProperties}
            >
                {children}
            </div>
        </div>
    );
}
