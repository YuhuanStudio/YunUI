"use client";
import { cn } from './chunk-C6SLNSSK.js';
import * as React from 'react';
import { ChevronLeft, MoreHorizontal, ChevronRight } from 'lucide-react';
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
var navButton = "inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-full px-2 text-ui tabular-nums text-soft transition-colors duration-(--dur-fast) ease-(--ease-standard) hover:bg-hover hover:text-foreground disabled:pointer-events-none disabled:opacity-40 focus-ring-inset";
var Pagination = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({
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
  }, ref) => {
    const counted = totalPages !== void 0;
    if (counted && totalPages <= 1) return null;
    const canPrevious = counted ? page > 1 : hasPrevious ?? page > 1;
    const canNext = counted ? page < totalPages : hasNext;
    const previous = labels?.previous ?? previousLabel ?? "Go to previous page";
    const next = labels?.next ?? nextLabel ?? "Go to next page";
    return /* @__PURE__ */ jsxs("nav", { ref, "aria-label": ariaLabel, className: cn("flex items-center justify-center gap-0.5", className), ...props, children: [
      /* @__PURE__ */ jsxs("button", { type: "button", "aria-label": previous, disabled: !canPrevious, onClick: () => onPageChange(page - 1), className: navButton, children: [
        /* @__PURE__ */ jsx(ChevronLeft, { size: 16, "aria-hidden": true }),
        showLabels && /* @__PURE__ */ jsx("span", { className: "hidden pr-1 sm:inline", children: previous })
      ] }),
      !counted && /* @__PURE__ */ jsx("span", { className: "px-2 text-ui tabular-nums whitespace-nowrap", children: labels?.current ? labels.current(page) : `Page ${page}` }),
      counted && getPageRange(page, totalPages, siblingCount).map(
        (token, i) => token === "ellipsis" ? (
          // Drawn as the letters are, so it sits on their middle and not on the baseline.
          /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "flex h-8 w-6 items-center justify-center text-muted-foreground", children: /* @__PURE__ */ jsx(MoreHorizontal, { size: 14 }) }, `ellipsis-${i}`)
        ) : /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            "aria-label": labels?.page ? labels.page(token) : `Go to page ${token}`,
            "aria-current": token === page ? "page" : void 0,
            onClick: () => onPageChange(token),
            className: cn(navButton, token === page && "bg-selected font-medium text-foreground hover:bg-selected"),
            children: token
          },
          token
        )
      ),
      /* @__PURE__ */ jsxs("button", { type: "button", "aria-label": next, disabled: !canNext, onClick: () => onPageChange(page + 1), className: navButton, children: [
        showLabels && /* @__PURE__ */ jsx("span", { className: "hidden pl-1 sm:inline", children: next }),
        /* @__PURE__ */ jsx(ChevronRight, { size: 16, "aria-hidden": true })
      ] })
    ] });
  }
); yunuiPart.displayName = "Pagination"; return yunuiPart; })();


export { Pagination };
//# sourceMappingURL=chunk-NMHYWVUV.js.map
//# sourceMappingURL=chunk-NMHYWVUV.js.map