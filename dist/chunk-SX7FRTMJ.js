"use client";
import { Pagination } from './chunk-NMHYWVUV.js';
import { jsx } from 'react/jsx-runtime';

function SimplePagination({ currentPage, hasPrevious, hasNext, onPrevious, onNext, labels }) {
  return /* @__PURE__ */ jsx(
    Pagination,
    {
      page: currentPage,
      hasPrevious,
      hasNext,
      onPageChange: (page) => page < currentPage ? onPrevious() : onNext(),
      showLabels: true,
      labels: { previous: labels?.previous ?? "Previous", next: labels?.next ?? "Next", current: labels?.page }
    }
  );
}

export { SimplePagination };
//# sourceMappingURL=chunk-SX7FRTMJ.js.map
//# sourceMappingURL=chunk-SX7FRTMJ.js.map