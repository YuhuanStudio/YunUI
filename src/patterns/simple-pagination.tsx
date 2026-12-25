"use client";

import type { ReactNode } from "react";
import { Pagination } from "../primitives/pagination";

interface SimplePaginationProps {
  /** 1-indexed current page, shown in the centre indicator. */
  currentPage: number;
  /** Whether a previous page exists. Defaults to `currentPage > 1`. */
  hasPrevious?: boolean;
  /** Whether a next page exists — cursor-style, for lists with no known total. */
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
  /** Localized labels. `page` renders the centre indicator (default `Page {n}`). */
  labels?: { previous?: string; next?: string; page?: (n: number) => ReactNode };
}

/** `Pagination` for a list with no known total. */
export function SimplePagination({ currentPage, hasPrevious, hasNext, onPrevious, onNext, labels }: SimplePaginationProps) {
  return (
    <Pagination
      page={currentPage}
      hasPrevious={hasPrevious}
      hasNext={hasNext}
      onPageChange={(page) => (page < currentPage ? onPrevious() : onNext())}
      showLabels
      labels={{ previous: labels?.previous ?? "Previous", next: labels?.next ?? "Next", current: labels?.page }}
    />
  );
}
