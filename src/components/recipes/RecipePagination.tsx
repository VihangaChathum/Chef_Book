"use client";

import { Button } from "@/components/ui";

export interface RecipePaginationProps {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (nextPage: number) => void;
}

export function RecipePagination({
  page,
  totalPages,
  total,
  onPageChange,
}: RecipePaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col items-center justify-between gap-4 border-t border-sand pt-6 sm:flex-row"
    >
      <p className="text-sm text-charcoal">
        Showing page <span className="font-semibold text-espresso">{page}</span>{" "}
        of <span className="font-semibold text-espresso">{totalPages}</span> (
        {total} recipes)
      </p>

      <div className="flex flex-wrap justify-center gap-2">
        {totalPages > 2 && (
          <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => onPageChange(1)}>
            First
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
        {totalPages > 2 && (
          <Button
            variant="ghost"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => onPageChange(totalPages)}
          >
            Last
          </Button>
        )}
      </div>
    </nav>
  );
}
