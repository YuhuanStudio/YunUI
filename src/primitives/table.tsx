"use client";

// =====================================================
// TABLE
// Semantic, presentational table family using design-system tokens.
// =====================================================

import * as React from "react";
import { ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react";
import { cn } from "../lib/cn";
import { TextAction } from "./parts";
import { ScrollFade } from "./scroll-fade";
import { useScrollableTabStop } from "../lib/hooks";

/**
 * Table root — wraps a `<table>` in an overflow container so wide tables scroll
 * horizontally instead of breaking the layout. `className` is applied to the
 * inner `<table>`; pass `containerClassName` to style the scroll wrapper.
 */
export const Table = React.forwardRef<
    HTMLTableElement,
    React.TableHTMLAttributes<HTMLTableElement> & {
        /** Class applied to the outer scroll/overflow wrapper. */
        containerClassName?: string;
        /**
         * Accessible name for the scroll region, used only when the table is
         * actually overflowing and therefore focusable (e.g. "Transactions,
         * scrollable"). The library ships no copy, so without it the region is
         * focusable but unnamed.
         */
        scrollLabel?: string;
        /**
         * Stack each row into a labelled card below the `md` breakpoint, so dense
         * many-column tables stay readable on narrow screens instead of forcing a
         * horizontal scroll. Pair with `<TableCell label="…">` to label each value.
         */
        responsive?: boolean;
        /** A hairline between rows, for dense figures that would run together. It starts and ends at the text. */
        lines?: boolean;
    }
>(({ className, containerClassName, responsive, lines, scrollLabel, ...props }, ref) => {
    // The wrapper fades its right edge while columns are past it, and is a tab stop only then: Safari and
    // Firefox do not focus scroll containers on their own, and a permanent tabIndex would be a dead stop.
    const scrollRef = React.useRef<HTMLDivElement>(null);
    const scrolls = useScrollableTabStop(scrollRef) === 0;
    return (
    <ScrollFade
        axis="x"
        ref={scrollRef}
        role={scrolls && scrollLabel ? "region" : undefined}
        aria-label={scrolls ? scrollLabel : undefined}
        className={cn("relative w-full rounded-2xl p-1", containerClassName)}
    >
        <table
            ref={ref}
            className={cn(
                // cells apart, so that the fill of a row can have corners
                "yunui-table w-full caption-bottom border-separate border-spacing-0 text-ui",
                lines && "yunui-table-lines",
                responsive && "yunui-table-responsive",
                className
            )}
            {...props}
        />
    </ScrollFade>
    );
});
Table.displayName = "Table";

/** Table header group (`<thead>`); contains the column-header row(s). */
export const TableHeader = React.forwardRef<
    HTMLTableSectionElement,
    React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
    <thead
        ref={ref}
        className={className}
        {...props}
    />
));
TableHeader.displayName = "TableHeader";

/** Table body group (`<tbody>`). */
export const TableBody = React.forwardRef<
    HTMLTableSectionElement,
    React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
    <tbody
        ref={ref}
        className={className}
        {...props}
    />
));
TableBody.displayName = "TableBody";

/** Table footer group (`<tfoot>`): a summary row, told by its weight and the room above it. */
export const TableFooter = React.forwardRef<
    HTMLTableSectionElement,
    React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
    <tfoot
        ref={ref}
        className={cn("font-semibold [&_td]:pt-4 [&_tr]:hover:[--row-fill:transparent]", className)}
        {...props}
    />
));
TableFooter.displayName = "TableFooter";

/** Table row (`<tr>`). One that can be pressed has a hover fill, which its cells paint so that it has corners. */
export const TableRow = React.forwardRef<
    HTMLTableRowElement,
    React.HTMLAttributes<HTMLTableRowElement> & {
        /**
         * Fill the row under the pointer. Pass `true` where something else makes the row pressable, `false` to
         * keep a pressable one still.
         * @defaultValue true with `onClick`, `onDoubleClick`, `onContextMenu` or `tabIndex`
         */
        interactive?: boolean;
    }
>(({ className, interactive, ...props }, ref) => (
    <tr
        ref={ref}
        className={cn(
            "[--row-fill:transparent]",
            (interactive ?? !!(props.onClick || props.onDoubleClick || props.onContextMenu || props.tabIndex !== undefined)) && "hover:[--row-fill:var(--color-hover)]",
            "aria-selected:[--row-fill:var(--color-selected)] data-[state=selected]:[--row-fill:var(--color-selected)]",
            className
        )}
        {...props}
    />
));
TableRow.displayName = "TableRow";

/**
 * Column header cell (`<th>`): muted, small.
 *
 * Pass `onSort` to make it a sort control — the content renders as a button with an
 * asc/desc/unsorted chevron and the `<th>` gets `aria-sort`; `sortDirection` is the column's
 * current state (`"asc"`/`"desc"`, or `false`/omitted when it isn't the active sort column).
 * `align` also aligns the sort control (use `"right"` for numeric columns).
 */
export const TableHead = React.forwardRef<
    HTMLTableCellElement,
    React.ThHTMLAttributes<HTMLTableCellElement> & {
        onSort?: () => void;
        sortDirection?: "asc" | "desc" | false;
        align?: "left" | "right" | "center";
        /** `true` sets capitals with tracking. @defaultValue false */
        uppercase?: boolean;
        /** Drawn after the heading and outside its sort button, for a second control such as a resize handle. */
        trailing?: React.ReactNode;
    }
>(({ className, onSort, sortDirection, align = "left", uppercase = false, trailing, children, ...props }, ref) => {
    const alignClass =
        align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left";
    const caseClass = uppercase
        // design-ok: capitals only when the host asks for them
        ? "text-2xs font-medium uppercase tracking-wider"
        : "text-xs font-medium normal-case tracking-normal";
    const head = cn(
        // whitespace-nowrap: header labels are short and must never wrap — CJK labels in
        // particular would otherwise break mid-word (能力 → 能/力) in narrow columns / WebKit.
        "yunui-th h-9 whitespace-nowrap px-3 align-middle text-muted-foreground [&:has([role=checkbox])]:pr-0",
        caseClass,
        alignClass,
        className
    );

    if (!onSort) {
        return (
            <th ref={ref} className={head} {...props}>
                {children}
                {trailing}
            </th>
        );
    }

    const Icon =
        sortDirection === "asc" ? ChevronUp : sortDirection === "desc" ? ChevronDown : ChevronsUpDown;
    return (
        <th
            ref={ref}
            aria-sort={sortDirection === "asc" ? "ascending" : sortDirection === "desc" ? "descending" : "none"}
            className={head}
            {...props}
        >
            {/* pulled out by its own padding, so the heading stays level with the cells under it */}
            <TextAction
                onClick={onSort}
                className={cn(
                    "hit-area -mx-1.5 max-w-[calc(100%+0.75rem)]",
                    // design-ok: as its heading
                    uppercase ? "uppercase tracking-wider" : "text-xs font-medium normal-case tracking-normal",
                )}
            >
                {children}
                <Icon aria-hidden className={cn("shrink-0", sortDirection ? "text-foreground" : "opacity-60")} />
            </TextAction>
            {trailing}
        </th>
    );
});
TableHead.displayName = "TableHead";

/** Standard data cell (`<td>`). */
// memo: a cell given the same plain words and classes again is left where it is. A function rather than a
// forwardRef (React 19 hands `ref` over as a prop), so that it is one component per cell and not two.
/** Standard data cell (`<td>`). */
export const TableCell = React.memo(function TableCell({ className, label, ...props }: React.TdHTMLAttributes<HTMLTableCellElement> & {
    /** Column label shown beside the value when the parent `<Table responsive>`
     *  stacks rows into cards on narrow screens. */
    label?: string;
    ref?: React.Ref<HTMLTableCellElement>;
}) {
    return (
        <td
            data-label={label}
            className={cn("yunui-td px-3 py-2.5 align-middle [&:has([role=checkbox])]:pr-0 [&[align=right]]:tabular-nums", className)}
            {...props}
        />
    );
});
TableCell.displayName = "TableCell";

/** Caption (`<caption>`) rendered below the table; muted helper text. */
export const TableCaption = React.forwardRef<
    HTMLTableCaptionElement,
    React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
    <caption
        ref={ref}
        className={cn("mt-3 text-xs text-muted-foreground", className)}
        {...props}
    />
));
TableCaption.displayName = "TableCaption";

// ---- short aliases --------------------------------------------------------

export {
    TableHeader as Thead,
    TableBody as Tbody,
    TableFooter as Tfoot,
    TableRow as Tr,
    TableHead as Th,
    TableCell as Td,
};
