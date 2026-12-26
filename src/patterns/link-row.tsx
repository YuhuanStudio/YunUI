"use client";

import { type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "../lib/cn";
import { useYunUI } from "../adapters/context";
import { listedRowClass, rowBoxClass, useInRowList } from "./row-list";

// =====================================================
// LINK ROW
// A tappable row that links somewhere: a leading icon, a title + description,
// and a trailing chevron. Used for support links, settings navigation, "manage
// X" entries. External links open in a new tab; internal ones use the adapter
// Link. Presentation only.
// =====================================================

export interface LinkRowProps {
    icon?: ReactNode;
    title: ReactNode;
    description?: ReactNode;
    /** Destination. */
    href: string;
    /** Open in a new tab via a plain anchor (default false → adapter Link). */
    external?: boolean;
    className?: string;
}

export function LinkRow({ icon, title, description, href, external, className }: LinkRowProps) {
    const { Link } = useYunUI();
    const listed = useInRowList();

    const inner = (
        <>
            {icon != null && <span className="flex size-5 shrink-0 items-center justify-center text-muted-foreground [&>svg]:size-4">{icon}</span>}
            <span className="flex min-w-0 flex-1 flex-col">
                <span title={typeof title === "string" ? title : undefined} className="truncate text-ui font-medium text-foreground">{title}</span>
                {description && <span title={typeof description === "string" ? description : undefined} className="truncate text-2xs text-muted-foreground">{description}</span>}
            </span>
            <ChevronRight size={14} aria-hidden className="shrink-0 text-muted-foreground" />
        </>
    );

    const cls = cn("flex min-h-11 items-center gap-2 py-2 transition-colors duration-(--dur-fast) hover:bg-hover focus-ring-inset", listed ? cn(listedRowClass, "px-2") : cn(rowBoxClass, "px-3"), className);

    if (external) {
        return (
            <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
                {inner}
            </a>
        );
    }
    return (
        <Link href={href} className={cls}>
            {inner}
        </Link>
    );
}
