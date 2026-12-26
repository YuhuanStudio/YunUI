"use client";

import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { Badge } from "./badge";

const GAP = 4;

export interface TagListProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /** The tags, in the order they are kept: the first ones are the ones shown. */
    tags: string[];
    /** Draws one tag. @defaultValue an outline `Badge` */
    renderTag?: (tag: string) => ReactNode;
    /** Words for the count of tags that did not fit, for assistive technology. @defaultValue "3 more: a, b, c" */
    moreLabel?: (count: number, tags: string[]) => string;
}

const outline = (tag: string) => <Badge variant="outline">{tag}</Badge>;
const more = (count: number, tags: string[]) => `${count} more: ${tags.join(", ")}`;

/** How many of these widths fit in `room`, leaving room for the count when not all do. */
export function fittingTags(widths: number[], room: number, countWidth: number): number {
    let used = 0;
    for (let i = 0; i < widths.length; i += 1) {
        const next = used + (i ? GAP : 0) + widths[i];
        const after = i < widths.length - 1 ? GAP + countWidth : 0;
        // one tag is always shown, cut short if it has to be
        if (next + after > room && i) return i;
        used = next;
    }
    return widths.length;
}

/**
 * Tags on one line: as many as fit, then "+3". It follows the width it is given, so it can stand in a table column that
 * is being resized.
 */
export function TagList({ tags, renderTag = outline, moreLabel = more, className, title, ...props }: TagListProps) {
    const ref = useRef<HTMLDivElement>(null);
    const [shown, setShown] = useState(tags.length);
    const signature = tags.join("\u0001");

    const measure = useRef(() => {});
    measure.current = () => {
        const el = ref.current;
        if (!el || !el.clientWidth) return;
        const items = Array.from(el.querySelectorAll<HTMLElement>("[data-tag]"), (tag) => tag.scrollWidth);
        const count = el.querySelector<HTMLElement>("[data-count]")?.offsetWidth ?? 0;
        // what the whole list asks for, for a column that is fitted to its contents
        el.dataset.natural = String(Math.ceil(items.reduce((sum, width) => sum + width, 0) + GAP * Math.max(0, items.length - 1)));
        setShown(fittingTags(items, el.clientWidth, count));
    };

    useIsomorphicLayoutEffect(() => measure.current(), [signature]);
    useEffect(() => {
        const el = ref.current;
        if (!el || typeof ResizeObserver === "undefined") return;
        let width = el.clientWidth;
        const observer = new ResizeObserver(() => {
            if (el.clientWidth === width) return;
            width = el.clientWidth;
            measure.current();
        });
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const hidden = tags.slice(shown);
    return (
        <div ref={ref} data-yunui="tag-list" title={title ?? (hidden.length ? tags.join(", ") : undefined)} className={cn("relative flex min-w-0 items-center gap-1 overflow-hidden", className)} {...props}>
            {tags.map((tag, i) => (
                // one that does not fit stays in the box, unseen and out of the line, so that it can be measured again
                <span key={`${tag}-${i}`} data-tag aria-hidden={i >= shown || undefined} className={cn("inline-flex shrink-0", i >= shown && "invisible absolute left-0 top-0", shown === 1 && i === 0 && hidden.length > 0 && "min-w-0 shrink overflow-hidden")}>
                    {renderTag(tag)}
                </span>
            ))}
            {/* widest it can be, so what fits does not depend on the number it shows */}
            <span data-count aria-hidden="true" className={cn("shrink-0 text-2xs font-medium tabular-nums text-muted-foreground", !hidden.length && "invisible absolute left-0 top-0")}>+{hidden.length || tags.length}</span>
            {hidden.length > 0 && <span className="sr-only">{moreLabel(hidden.length, hidden)}</span>}
        </div>
    );
}
