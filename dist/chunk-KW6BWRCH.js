"use client";
import { ScrollFade } from './chunk-XTWS34KR.js';
import { useScrollableTabStop } from './chunk-LELREKYN.js';
import { TextAction } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

var Table = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, containerClassName, responsive, lines, scrollLabel, ...props }, ref) => {
  const scrollRef = React.useRef(null);
  const scrolls = useScrollableTabStop(scrollRef) === 0;
  return /* @__PURE__ */ jsx(
    ScrollFade,
    {
      axis: "x",
      ref: scrollRef,
      role: scrolls && scrollLabel ? "region" : void 0,
      "aria-label": scrolls ? scrollLabel : void 0,
      className: cn("relative w-full rounded-2xl p-1", containerClassName),
      children: /* @__PURE__ */ jsx(
        "table",
        {
          ref,
          className: cn(
            // cells apart, so that the fill of a row can have corners
            "yunui-table w-full caption-bottom border-separate border-spacing-0 text-ui",
            lines && "yunui-table-lines",
            responsive && "yunui-table-responsive",
            className
          ),
          ...props
        }
      )
    }
  );
}); yunuiPart.displayName = "Table"; return yunuiPart; })();

var TableHeader = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "thead",
  {
    ref,
    className,
    ...props
  }
)); yunuiPart.displayName = "TableHeader"; return yunuiPart; })();

var TableBody = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "tbody",
  {
    ref,
    className,
    ...props
  }
)); yunuiPart.displayName = "TableBody"; return yunuiPart; })();

var TableFooter = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "tfoot",
  {
    ref,
    className: cn("font-semibold [&_td]:pt-4 [&_tr]:hover:[--row-fill:transparent]", className),
    ...props
  }
)); yunuiPart.displayName = "TableFooter"; return yunuiPart; })();

var TableRow = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, interactive, ...props }, ref) => /* @__PURE__ */ jsx(
  "tr",
  {
    ref,
    className: cn(
      "[--row-fill:transparent]",
      (interactive ?? !!(props.onClick || props.onDoubleClick || props.onContextMenu || props.tabIndex !== void 0)) && "hover:[--row-fill:var(--color-hover)]",
      "aria-selected:[--row-fill:var(--color-selected)] data-[state=selected]:[--row-fill:var(--color-selected)]",
      className
    ),
    ...props
  }
)); yunuiPart.displayName = "TableRow"; return yunuiPart; })();

var TableHead = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, onSort, sortDirection, align = "left", uppercase = false, trailing, children, ...props }, ref) => {
  const alignClass = align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left";
  const caseClass = uppercase ? "text-2xs font-medium uppercase tracking-wider" : "text-xs font-medium normal-case tracking-normal";
  const head = cn(
    // whitespace-nowrap: header labels are short and must never wrap — CJK labels in
    // particular would otherwise break mid-word (能力 → 能/力) in narrow columns / WebKit.
    "yunui-th h-9 whitespace-nowrap px-3 align-middle text-muted-foreground [&:has([role=checkbox])]:pr-0",
    caseClass,
    alignClass,
    className
  );
  if (!onSort) {
    return /* @__PURE__ */ jsxs("th", { ref, className: head, ...props, children: [
      children,
      trailing
    ] });
  }
  const Icon = sortDirection === "asc" ? ChevronUp : sortDirection === "desc" ? ChevronDown : ChevronsUpDown;
  return /* @__PURE__ */ jsxs(
    "th",
    {
      ref,
      "aria-sort": sortDirection === "asc" ? "ascending" : sortDirection === "desc" ? "descending" : "none",
      className: head,
      ...props,
      children: [
        /* @__PURE__ */ jsxs(
          TextAction,
          {
            onClick: onSort,
            className: cn(
              "hit-area -mx-1.5 max-w-[calc(100%+0.75rem)]",
              // design-ok: as its heading
              uppercase ? "uppercase tracking-wider" : "text-xs font-medium normal-case tracking-normal"
            ),
            children: [
              children,
              /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, className: cn("shrink-0", sortDirection ? "text-foreground" : "opacity-60") })
            ]
          }
        ),
        trailing
      ]
    }
  );
}); yunuiPart.displayName = "TableHead"; return yunuiPart; })();

var TableCell = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.memo(function TableCell2({ className, label, ...props }) {
  return /* @__PURE__ */ jsx(
    "td",
    {
      "data-label": label,
      className: cn("yunui-td px-3 py-2.5 align-middle [&:has([role=checkbox])]:pr-0 [&[align=right]]:tabular-nums", className),
      ...props
    }
  );
}); yunuiPart.displayName = "TableCell"; return yunuiPart; })();

var TableCaption = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "caption",
  {
    ref,
    className: cn("mt-3 text-xs text-muted-foreground", className),
    ...props
  }
)); yunuiPart.displayName = "TableCaption"; return yunuiPart; })();


export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow };
//# sourceMappingURL=chunk-KW6BWRCH.js.map
//# sourceMappingURL=chunk-KW6BWRCH.js.map