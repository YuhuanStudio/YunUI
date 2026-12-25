"use client";
import { jsx, jsxs } from 'react/jsx-runtime';
import * as React from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import { cn } from '../lib/cn.js';
import { useScrollableTabStop } from '../lib/hooks.js';

const Table = React.forwardRef(({ className, containerClassName, responsive, scrollLabel, ...props }, ref) => {
  const scrollRef = React.useRef(null);
  const tabIndex = useScrollableTabStop(scrollRef);
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref: scrollRef,
      tabIndex,
      role: tabIndex === 0 && scrollLabel ? "region" : void 0,
      "aria-label": tabIndex === 0 ? scrollLabel : void 0,
      className: cn("relative w-full overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg", containerClassName),
      children: /* @__PURE__ */ jsx(
        "table",
        {
          ref,
          className: cn(
            "yunui-table w-full caption-bottom border-collapse text-sm",
            responsive && "yunui-table-responsive",
            className
          ),
          ...props
        }
      )
    }
  );
});
Table.displayName = "Table";
const TableHeader = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "thead",
  {
    ref,
    className: cn("[&_tr]:border-b [&_tr]:border-(--border-default)", className),
    ...props
  }
));
TableHeader.displayName = "TableHeader";
const TableBody = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "tbody",
  {
    ref,
    className: cn("[&_tr:last-child]:border-0", className),
    ...props
  }
));
TableBody.displayName = "TableBody";
const TableFooter = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "tfoot",
  {
    ref,
    className: cn(
      "border-t border-(--border-default) bg-muted/30 font-medium [&>tr]:last:border-b-0",
      className
    ),
    ...props
  }
));
TableFooter.displayName = "TableFooter";
const TableRow = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "tr",
  {
    ref,
    className: cn(
      "border-b border-(--border-default) transition-colors hover:bg-(--bg-hover) data-[state=selected]:bg-muted",
      className
    ),
    ...props
  }
));
TableRow.displayName = "TableRow";
const TableHead = React.forwardRef(({ className, onSort, sortDirection, align = "left", uppercase = true, children, ...props }, ref) => {
  const alignClass = align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left";
  const caseClass = uppercase ? "text-[11px] font-medium uppercase tracking-wider" : "text-xs font-normal normal-case tracking-normal";
  const head = cn(
    // whitespace-nowrap: header labels are short and must never wrap — CJK labels in
    // particular would otherwise break mid-word (能力 → 能/力) in narrow columns / WebKit.
    "yunui-th h-10 whitespace-nowrap px-4 align-middle text-muted-foreground [&:has([role=checkbox])]:pr-0",
    caseClass,
    alignClass,
    className
  );
  if (!onSort) {
    return /* @__PURE__ */ jsx("th", { ref, className: head, ...props, children });
  }
  const Icon = sortDirection === "asc" ? ChevronUp : sortDirection === "desc" ? ChevronDown : ChevronsUpDown;
  const justify = align === "right" ? "justify-end" : align === "center" ? "justify-center" : "justify-start";
  return /* @__PURE__ */ jsx(
    "th",
    {
      ref,
      "aria-sort": sortDirection === "asc" ? "ascending" : sortDirection === "desc" ? "descending" : "none",
      className: head,
      ...props,
      children: /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: onSort,
          className: cn(
            "inline-flex w-full items-center gap-1 transition-colors hover:text-foreground",
            uppercase ? "uppercase tracking-wider" : "normal-case tracking-normal",
            justify
          ),
          children: [
            children,
            /* @__PURE__ */ jsx(
              Icon,
              {
                size: 12,
                "aria-hidden": true,
                className: cn("shrink-0", sortDirection ? "text-primary" : "opacity-40")
              }
            )
          ]
        }
      )
    }
  );
});
TableHead.displayName = "TableHead";
const TableCell = React.forwardRef(({ className, label, ...props }, ref) => /* @__PURE__ */ jsx(
  "td",
  {
    ref,
    "data-label": label,
    className: cn("yunui-td px-4 py-3 align-middle [&:has([role=checkbox])]:pr-0", className),
    ...props
  }
));
TableCell.displayName = "TableCell";
const TableCaption = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "caption",
  {
    ref,
    className: cn("mt-4 text-sm text-muted-foreground", className),
    ...props
  }
));
TableCaption.displayName = "TableCaption";

export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow, TableBody as Tbody, TableCell as Td, TableFooter as Tfoot, TableHead as Th, TableHeader as Thead, TableRow as Tr };
//# sourceMappingURL=table.js.map
//# sourceMappingURL=table.js.map