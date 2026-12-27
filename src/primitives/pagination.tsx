// =====================================================
// PAGINATION
// Controlled page navigator with ellipsis truncation.
// Presentational: the host owns page state + routing.
// =====================================================

"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { cn } from "../lib/cn";

/** Sentinel inserted into the visible-page list to render an ellipsis gap. */
type PageToken = number | "ellipsis";

interface PaginationProps extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
    /** The active page (1-based). */
    page: number;
    /** Total number of pages. Leave it out when it is unknown: the control is then previous, "Page n" and next. */
    totalPages?: number;
    /** Unknown total: whether there is a previous page. Defaults to `page > 1`. */
    hasPrevious?: boolean;
    /** Unknown total: whether there is a next page. */
    hasNext?: boolean;
    /** Show the previous and next words beside the arrows, from `sm` up. @defaultValue false */
    showLabels?: boolean;
    /** Called with the requested page when a control is activated. */
    onPageChange: (page: number) => void;
    /**
     * How many page buttons to show on each side of the current page before
     * collapsing into an ellipsis.
     * @defaultValue 1
     */
    siblingCount?: number;
    /** Accessible name for the wrapping nav landmark. @defaultValue "Pagination" */
    ariaLabel?: string;
    /** @deprecated Use labels.previous. Retained for 0.2.17 compatibility. */
    previousLabel?: string;
    /** @deprecated Use labels.next. Retained for 0.2.17 compatibility. */
    nextLabel?: string;
    /** Every string the control announces. Matches `BlogPagination.labels`. */
    labels?: {
        /** Previous-page button. @defaultValue "Go to previous page" */
        previous?: string;
        /** Next-page button. @defaultValue "Go to next page" */
        next?: string;
        /**
         * Names a numbered page button. The number alone is not a usable name
         * — this used to be a hardcoded `Go to page N`, in English, with no way
         * for the host to translate it.
         * @defaultValue (n) => `Go to page ${n}`
         */
        page?: (page: number) => string;
        /** Unknown total: the text between the arrows. @defaultValue (n) => `Page ${n}` */
        current?: (page: number) => React.ReactNode;
    };
}

/**
 * Build the truncated list of page tokens to render. Always keeps the first and
 * last page visible, shows `siblingCount` neighbours around the current page,
 * and fills the gaps with `"ellipsis"`.
 */
function getPageRange(page: number, totalPages: number, siblingCount: number): PageToken[] {
    // Pages we always want rendered as real buttons.
    const totalNumbers = siblingCount * 2 + 5; // first, last, current, 2 ellipses budget

    if (totalPages <= totalNumbers) {
        return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const leftSibling = Math.max(page - siblingCount, 1);
    const rightSibling = Math.min(page + siblingCount, totalPages);

    const showLeftEllipsis = leftSibling > 2;
    const showRightEllipsis = rightSibling < totalPages - 1;

    const tokens: PageToken[] = [1];

    if (showLeftEllipsis) {
        tokens.push("ellipsis");
    } else {
        // Fill the small gap between page 1 and the left sibling with numbers.
        for (let i = 2; i < leftSibling; i++) tokens.push(i);
    }

    for (let i = leftSibling; i <= rightSibling; i++) {
        if (i !== 1 && i !== totalPages) tokens.push(i);
    }

    if (showRightEllipsis) {
        tokens.push("ellipsis");
    } else {
        for (let i = rightSibling + 1; i < totalPages; i++) tokens.push(i);
    }

    if (totalPages > 1) tokens.push(totalPages);

    return tokens;
}

const navButton =
    "inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-full px-2 text-ui tabular-nums text-soft transition-colors duration-(--dur-fast) ease-(--ease-standard) hover:bg-hover hover:text-foreground disabled:pointer-events-none disabled:opacity-40 focus-ring-inset";

/**
 * Controlled pagination control. Renders previous/next arrows plus numbered
 * page buttons with ellipsis truncation. The current page is filled like any
 * other selected row and exposes `aria-current="page"`; prev/next are disabled
 * at the bounds.
 */
export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
    (
        {
            page,
            totalPages,
            onPageChange,
            siblingCount = 1,
            hasPrevious,
            hasNext = false,
            showLabels = false,
            ariaLabel = "Pagination",
            labels,
            previousLabel,
            nextLabel,
            className,
            ...props
        },
        ref
    ) => {
        const counted = totalPages !== undefined;
        if (counted && totalPages <= 1) return null;

        const canPrevious = counted ? page > 1 : (hasPrevious ?? page > 1);
        const canNext = counted ? page < totalPages : hasNext;
        const previous = labels?.previous ?? previousLabel ?? "Go to previous page";
        const next = labels?.next ?? nextLabel ?? "Go to next page";

        return (
            <nav ref={ref} aria-label={ariaLabel} className={cn("flex items-center justify-center gap-0.5", className)} {...props}>
                <button type="button" aria-label={previous} disabled={!canPrevious} onClick={() => onPageChange(page - 1)} className={navButton}>
                    <ChevronLeft size={16} aria-hidden />
                    {showLabels && <span className="hidden pr-1 sm:inline">{previous}</span>}
                </button>

                {!counted && <span className="px-2 text-ui tabular-nums whitespace-nowrap">{labels?.current ? labels.current(page) : `Page ${page}`}</span>}
                {counted && getPageRange(page, totalPages, siblingCount).map((token, i) =>
                    token === "ellipsis" ? (
                        // Drawn as the letters are, so it sits on their middle and not on the baseline.
                        <span key={`ellipsis-${i}`} aria-hidden="true" className="flex h-8 w-6 items-center justify-center text-muted-foreground">
                            <MoreHorizontal size={14} />
                        </span>
                    ) : (
                        <button
                            key={token}
                            type="button"
                            aria-label={labels?.page ? labels.page(token) : `Go to page ${token}`}
                            aria-current={token === page ? "page" : undefined}
                            onClick={() => onPageChange(token)}
                            className={cn(navButton, token === page && "bg-selected font-medium text-foreground hover:bg-selected")}
                        >
                            {token}
                        </button>
                    )
                )}

                <button type="button" aria-label={next} disabled={!canNext} onClick={() => onPageChange(page + 1)} className={navButton}>
                    {showLabels && <span className="hidden pl-1 sm:inline">{next}</span>}
                    <ChevronRight size={16} aria-hidden />
                </button>
            </nav>
        );
    }
);
Pagination.displayName = "Pagination";

export type { PaginationProps };
