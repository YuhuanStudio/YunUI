"use client";

import { forwardRef, useId, useState, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Chevron } from "../primitives/parts";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../primitives/collapsible";

// =====================================================
// SECTION CARD
// A card with a head: a bare icon, a title and a line under it, and one thing to do at the far end, level with the
// title. The head wraps: an action too wide to stand beside the title takes the line under it. Collapsible, the
// head is one button stretched over it, so the action is never inside a button.
// =====================================================

export interface SectionCardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
    /** A glyph before the title, drawn bare at 16px. */
    icon?: ReactNode;
    /** The heading. Keep it free of links and buttons when the card is `collapsible`: it is inside the toggle. */
    title: ReactNode;
    /** One or two quiet lines under the title. */
    description?: ReactNode;
    /** A button, a select or a status at the far end of the head. It wraps under the title when it cannot fit. */
    action?: ReactNode;
    /** Under the body, for the buttons that belong to the whole card. It folds away with the body. */
    footer?: ReactNode;
    /** `none` lets a table or a list reach the card's edges; the head keeps its own room. @defaultValue "default" */
    padding?: "default" | "none";
    /** The head opens and shuts the body. @defaultValue false */
    collapsible?: boolean;
    /** Whether a collapsible card starts open, when `open` is left out. @defaultValue true */
    defaultOpen?: boolean;
    /** Open state of a collapsible card, held by the host. */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** The element of the card. A `section` is named by its title. @defaultValue "section" */
    as?: "section" | "div" | "article" | "aside";
    /** Level of the title's heading. @defaultValue 2 */
    headingLevel?: 2 | 3 | 4 | 5 | 6;
}

/** A card with a titled head, optionally foldable. The body is `children`. */
export const SectionCard = forwardRef<HTMLElement, SectionCardProps>(function SectionCard(
    { icon, title, description, action, footer, padding = "default", collapsible = false, defaultOpen = true, open, onOpenChange, as = "section", headingLevel = 2, className, children, ...props },
    ref,
) {
    const titleId = useId();
    const [own, setOwn] = useState(defaultOpen);
    const shown = open ?? own;
    const change = (next: boolean) => {
        setOwn(next);
        onOpenChange?.(next);
    };
    const Tag = as as "section";
    const Heading = `h${headingLevel}` as "h2";
    const flush = padding === "none";
    const has = (node: ReactNode) => node !== undefined && node !== null && node !== false;

    const words = (
        <Heading id={titleId} className="yunui-card-title m-0 min-w-0 text-sm font-semibold leading-5 [overflow-wrap:anywhere]">
            {collapsible ? (
                <CollapsibleTrigger asChild>
                    {/* its ::after covers the head, so the whole head is pressed and the name stays the title */}
                    <button type="button" className="cursor-pointer text-start font-semibold focus-ring-cover after:rounded-2xl!">{title}</button>
                </CollapsibleTrigger>
            ) : title}
        </Heading>
    );

    const head = (
        <div data-slot="head" className={cn("relative flex items-start gap-2 p-4", collapsible && "rounded-[inherit]")}>
            <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-4 gap-y-3">
                <div className="flex min-w-40 flex-1 items-start gap-2.5">
                    {has(icon) && <span aria-hidden="true" className="flex h-5 shrink-0 items-center text-muted-foreground [&>svg]:size-4">{icon}</span>}
                    <div className="min-w-0 flex-1">
                        {words}
                        {has(description) && <p className="m-0 mt-0.5 text-xs text-muted-foreground [overflow-wrap:anywhere]">{description}</p>}
                    </div>
                </div>
                {/* over the toggle's cover, and centred on the title's line whatever its height */}
                {has(action) && <div data-slot="action" className="relative z-10 -my-1 flex min-h-7 max-w-full flex-wrap items-center gap-2">{action}</div>}
            </div>
            {collapsible && (
                <span aria-hidden="true" className="flex h-5 shrink-0 items-center">
                    <Chevron open={shown} />
                </span>
            )}
        </div>
    );

    const rest = has(children) || has(footer) ? (
        <>
            {has(children) && <div data-slot="body" className={cn("min-w-0", !flush && "-mt-1 px-4 pb-4")}>{children}</div>}
            {has(footer) && <div data-slot="footer" className={cn("flex flex-wrap items-center gap-2 px-4 pb-4", (flush || !has(children)) && "pt-1")}>{footer}</div>}
        </>
    ) : null;

    const card = (
        <Tag
            ref={ref}
            data-yunui="section-card"
            aria-labelledby={as === "div" ? undefined : titleId}
            className={cn("card min-w-0", flush && "overflow-clip", className)}
            {...props}
        >
            {head}
            {collapsible ? <CollapsibleContent className="motion-reduce:animate-none">{rest}</CollapsibleContent> : rest}
        </Tag>
    );

    if (!collapsible) return card;
    return (
        <Collapsible asChild open={shown} onOpenChange={change}>
            {card}
        </Collapsible>
    );
});
