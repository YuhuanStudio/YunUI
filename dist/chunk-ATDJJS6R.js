"use client";
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function getPageRange(page, totalPages, siblingCount) {
  const totalNumbers = siblingCount * 2 + 5;
  if (totalPages <= totalNumbers) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const leftSibling = Math.max(page - siblingCount, 1);
  const rightSibling = Math.min(page + siblingCount, totalPages);
  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < totalPages - 1;
  const tokens = [1];
  if (showLeftEllipsis) {
    tokens.push("ellipsis");
  } else {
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
var navButton = "inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-xl border border-(--border-default) bg-(--bg-elevated) px-2 text-sm transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) hover:border-(--border-strong) hover:bg-(--bg-hover) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 disabled:pointer-events-none disabled:opacity-50";
var Pagination = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(
  ({
    page,
    totalPages,
    onPageChange,
    siblingCount = 1,
    ariaLabel = "Pagination",
    labels,
    previousLabel,
    nextLabel,
    className,
    ...props
  }, ref) => {
    if (totalPages <= 1) return null;
    const tokens = getPageRange(page, totalPages, siblingCount);
    const isFirst = page <= 1;
    const isLast = page >= totalPages;
    return /* @__PURE__ */ jsxs(
      "nav",
      {
        ref,
        "aria-label": ariaLabel,
        className: cn("flex items-center justify-center gap-1.5", className),
        ...props,
        children: [
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              "aria-label": labels?.previous ?? previousLabel ?? "Go to previous page",
              disabled: isFirst,
              onClick: () => !isFirst && onPageChange(page - 1),
              className: navButton,
              children: /* @__PURE__ */ jsx(ChevronLeft, { size: 16 })
            }
          ),
          tokens.map(
            (token, i) => token === "ellipsis" ? /* @__PURE__ */ jsx(
              "span",
              {
                "aria-hidden": "true",
                className: "flex h-9 min-w-9 items-center justify-center text-muted-foreground",
                children: "\u2026"
              },
              `ellipsis-${i}`
            ) : /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                "aria-label": labels?.page ? labels.page(token) : `Go to page ${token}`,
                "aria-current": token === page ? "page" : void 0,
                onClick: () => onPageChange(token),
                className: cn(
                  navButton,
                  token === page && "border-primary bg-primary text-primary-foreground hover:border-primary hover:bg-primary"
                ),
                children: token
              },
              token
            )
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              "aria-label": labels?.next ?? nextLabel ?? "Go to next page",
              disabled: isLast,
              onClick: () => !isLast && onPageChange(page + 1),
              className: navButton,
              children: /* @__PURE__ */ jsx(ChevronRight, { size: 16 })
            }
          )
        ]
      }
    );
  }
); c.displayName = "Pagination"; return c; })();


export { Pagination };
//# sourceMappingURL=chunk-ATDJJS6R.js.map
//# sourceMappingURL=chunk-ATDJJS6R.js.map