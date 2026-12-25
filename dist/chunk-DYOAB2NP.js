"use client";
import { Button } from './chunk-CAAJ7LMM.js';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

function BlogPagination({
  currentPage,
  totalPages,
  onPageChange,
  labels
}) {
  const handlePageChange = onPageChange;
  const previousLabel = labels?.previous ?? "Previous";
  const nextLabel = labels?.next ?? "Next";
  if (totalPages <= 1) return null;
  const maxVisible = 3;
  let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  const end = Math.min(totalPages, start + maxVisible - 1);
  start = Math.max(1, end - maxVisible + 1);
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  return /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center gap-1.5 sm:gap-2", children: [
    /* @__PURE__ */ jsxs(
      Button,
      {
        variant: "ghost",
        size: "sm",
        onClick: () => handlePageChange(currentPage - 1),
        disabled: currentPage === 1,
        "aria-label": previousLabel,
        children: [
          /* @__PURE__ */ jsx(ChevronLeft, { size: 16, "aria-hidden": true }),
          /* @__PURE__ */ jsx("span", { className: "ml-1 hidden sm:inline", children: previousLabel })
        ]
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
      start > 1 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Button, { variant: "ghost", size: "sm", onClick: () => handlePageChange(1), className: "w-8 h-8 p-0 justify-center text-sm", children: "1" }),
        start > 2 && /* @__PURE__ */ jsx("span", { className: "px-2 text-muted-foreground", children: "..." })
      ] }),
      pages.map((page) => /* @__PURE__ */ jsx(
        Button,
        {
          variant: "ghost",
          size: "sm",
          onClick: () => handlePageChange(page),
          "aria-current": page === currentPage ? "page" : void 0,
          className: `w-8 h-8 p-0 justify-center text-sm ${page === currentPage ? "font-semibold" : ""}`,
          style: page === currentPage ? { color: "var(--text-primary)" } : void 0,
          children: page
        },
        page
      )),
      end < totalPages && /* @__PURE__ */ jsxs(Fragment, { children: [
        end < totalPages - 1 && /* @__PURE__ */ jsx("span", { className: "px-2 text-muted-foreground", children: "..." }),
        /* @__PURE__ */ jsx(
          Button,
          {
            variant: "ghost",
            size: "sm",
            onClick: () => handlePageChange(totalPages),
            className: "w-8 h-8 p-0 justify-center text-sm",
            children: totalPages
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxs(
      Button,
      {
        variant: "ghost",
        size: "sm",
        onClick: () => handlePageChange(currentPage + 1),
        disabled: currentPage === totalPages,
        "aria-label": nextLabel,
        children: [
          /* @__PURE__ */ jsx("span", { className: "mr-1 hidden sm:inline", children: nextLabel }),
          /* @__PURE__ */ jsx(ChevronRight, { size: 16, "aria-hidden": true })
        ]
      }
    )
  ] });
}

export { BlogPagination };
//# sourceMappingURL=chunk-DYOAB2NP.js.map
//# sourceMappingURL=chunk-DYOAB2NP.js.map