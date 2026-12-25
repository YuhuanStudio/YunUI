"use client";
import { Pagination } from './chunk-YVTW3QM5.js';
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
//# sourceMappingURL=chunk-6QQY2A5E.js.map
//# sourceMappingURL=chunk-6QQY2A5E.js.map