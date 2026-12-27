"use client";
import { Pagination } from './chunk-EVJFIGRK.js';
import { jsx } from 'react/jsx-runtime';

function BlogPagination({ currentPage, totalPages, onPageChange, labels }) {
  return /* @__PURE__ */ jsx(Pagination, { page: currentPage, totalPages, onPageChange, showLabels: true, labels: { previous: labels?.previous ?? "Previous", next: labels?.next ?? "Next" } });
}

export { BlogPagination };
//# sourceMappingURL=chunk-MGWGOYPH.js.map
//# sourceMappingURL=chunk-MGWGOYPH.js.map