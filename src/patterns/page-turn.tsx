"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useYunUI } from "../adapters/context";
import { cn } from "../lib/cn";

// =====================================================
// PAGE TURN
// The pages before and after this one, at the foot of a document: a small word and the title, no boxes. For numbered
// pages of a list use `Pagination`.
// =====================================================

export interface PageTurnLink {
    href: string;
    /** The page's title; up to two lines. */
    title: ReactNode;
}

export interface PageTurnProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
    /** The page before, in reading order. Left out on the first page. */
    previous?: PageTurnLink | null;
    /** The page after. Left out on the last. */
    next?: PageTurnLink | null;
    /** @defaultValue previous: "Previous", next: "Next", nav: "Previous and next page" */
    labels?: { previous?: string; next?: string; nav?: string };
}

/** Links to the previous and next page. One alone keeps its side. With neither it draws nothing. */
export function PageTurn({ previous, next, labels, className, ...props }: PageTurnProps) {
    const { Link } = useYunUI();
    if (!previous && !next) return null;
    const side = (link: PageTurnLink, forward: boolean) => {
        const Glyph = forward ? ChevronRight : ChevronLeft;
        const word = forward ? (labels?.next ?? "Next") : (labels?.previous ?? "Previous");
        return (
            <Link
                href={link.href}
                rel={forward ? "next" : "prev"}
                className={cn("flex min-h-11 min-w-0 flex-col gap-0.5 rounded-xl px-2 py-1.5 no-underline transition-colors duration-(--dur-fast) hover:bg-hover focus-ring-inset", forward ? "items-end text-end @min-[24rem]:col-start-2" : "items-start text-start")}
            >
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    {!forward && <Glyph aria-hidden className="size-3 shrink-0 rtl:rotate-180" />}
                    {word}
                    {forward && <Glyph aria-hidden className="size-3 shrink-0 rtl:rotate-180" />}
                </span>
                <span className="line-clamp-2 max-w-full break-words text-sm font-medium text-foreground">{link.title}</span>
            </Link>
        );
    };
    return (
        <nav {...props} aria-label={labels?.nav ?? "Previous and next page"} data-yunui="page-turn" className={cn("@container w-full min-w-0", className)}>
            <div className="grid grid-cols-1 gap-2 @min-[24rem]:grid-cols-2 @min-[24rem]:gap-4">
                {previous && side(previous, false)}
                {next && side(next, true)}
            </div>
        </nav>
    );
}
