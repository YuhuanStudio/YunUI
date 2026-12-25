"use client";
import { Button } from './chunk-FPLQ3UT3.js';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function SimplePagination({
  currentPage,
  hasPrevious,
  hasNext,
  onPrevious,
  onNext,
  labels
}) {
  const canPrev = hasPrevious ?? currentPage > 1;
  const previousLabel = labels?.previous ?? "Previous";
  const nextLabel = labels?.next ?? "Next";
  const pageNode = labels?.page ? labels.page(currentPage) : `Page ${currentPage}`;
  return /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center gap-1.5 sm:gap-2", children: [
    /* @__PURE__ */ jsxs(Button, { variant: "ghost", size: "sm", onClick: onPrevious, disabled: !canPrev, "aria-label": previousLabel, children: [
      /* @__PURE__ */ jsx(ChevronLeft, { size: 16, "aria-hidden": true }),
      /* @__PURE__ */ jsx("span", { className: "ml-1 hidden sm:inline", children: previousLabel })
    ] }),
    /* @__PURE__ */ jsx("span", { className: "px-3 text-sm font-medium tabular-nums whitespace-nowrap", children: pageNode }),
    /* @__PURE__ */ jsxs(Button, { variant: "ghost", size: "sm", onClick: onNext, disabled: !hasNext, "aria-label": nextLabel, children: [
      /* @__PURE__ */ jsx("span", { className: "mr-1 hidden sm:inline", children: nextLabel }),
      /* @__PURE__ */ jsx(ChevronRight, { size: 16, "aria-hidden": true })
    ] })
  ] });
}

export { SimplePagination };
//# sourceMappingURL=chunk-JVOF3BVG.js.map
//# sourceMappingURL=chunk-JVOF3BVG.js.map