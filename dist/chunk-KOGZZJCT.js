"use client";
import { Pagination } from './chunk-5BF54IP5.js';
import { jsx } from 'react/jsx-runtime';

function BlogPagination({ currentPage, totalPages, onPageChange, labels }) {
  return /* @__PURE__ */ jsx(Pagination, { page: currentPage, totalPages, onPageChange, showLabels: true, labels: { previous: labels?.previous ?? "Previous", next: labels?.next ?? "Next" } });
}

export { BlogPagination };
//# sourceMappingURL=chunk-KOGZZJCT.js.map
//# sourceMappingURL=chunk-KOGZZJCT.js.map