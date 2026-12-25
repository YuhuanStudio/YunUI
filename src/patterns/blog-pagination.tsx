"use client";

import { Pagination } from "../primitives/pagination";

interface BlogPaginationProps {
  currentPage: number;
  totalPages: number;
  /** Navigate to a page. The host app owns routing / query-string updates. */
  onPageChange: (page: number) => void;
  /** Localized labels; default to English. */
  labels?: { previous?: string; next?: string };
}

/** `Pagination` with the words beside its arrows. */
export function BlogPagination({ currentPage, totalPages, onPageChange, labels }: BlogPaginationProps) {
  return <Pagination page={currentPage} totalPages={totalPages} onPageChange={onPageChange} showLabels labels={{ previous: labels?.previous ?? "Previous", next: labels?.next ?? "Next" }} />;
}
