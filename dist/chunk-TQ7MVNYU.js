"use client";
import { useScrollableTabStop } from './chunk-PCTRXDER.js';
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

var Table = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, containerClassName, responsive, scrollLabel, ...props }, ref) => {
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
}); c.displayName = "Table"; return c; })();

var TableHeader = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "thead",
  {
    ref,
    className: cn("[&_tr]:border-b [&_tr]:border-(--border-default)", className),
    ...props
  }
)); c.displayName = "TableHeader"; return c; })();

var TableBody = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "tbody",
  {
    ref,
    className: cn("[&_tr:last-child]:border-0", className),
    ...props
  }
)); c.displayName = "TableBody"; return c; })();

var TableFooter = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "tfoot",
  {
    ref,
    className: cn(
      "border-t border-(--border-default) bg-muted/30 font-medium [&>tr]:last:border-b-0",
      className
    ),
    ...props
  }
)); c.displayName = "TableFooter"; return c; })();

var TableRow = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "tr",
  {
    ref,
    className: cn(
      "border-b border-(--border-default) transition-colors hover:bg-(--bg-hover) data-[state=selected]:bg-muted",
      className
    ),
    ...props
  }
)); c.displayName = "TableRow"; return c; })();

var TableHead = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, onSort, sortDirection, align = "left", uppercase = true, children, ...props }, ref) => {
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
}); c.displayName = "TableHead"; return c; })();

var TableCell = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, label, ...props }, ref) => /* @__PURE__ */ jsx(
  "td",
  {
    ref,
    "data-label": label,
    className: cn("yunui-td px-4 py-3 align-middle [&:has([role=checkbox])]:pr-0", className),
    ...props
  }
)); c.displayName = "TableCell"; return c; })();

var TableCaption = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "caption",
  {
    ref,
    className: cn("mt-4 text-sm text-muted-foreground", className),
    ...props
  }
)); c.displayName = "TableCaption"; return c; })();


export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow };
//# sourceMappingURL=chunk-TQ7MVNYU.js.map
//# sourceMappingURL=chunk-TQ7MVNYU.js.map