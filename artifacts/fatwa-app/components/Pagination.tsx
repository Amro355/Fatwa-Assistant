"use client";

import { ChevronRight, ChevronLeft } from "lucide-react";

interface PaginationProps {
  total: number;
  page: number;
  pageSize: number;
  basePath: string;
  queryParams?: Record<string, string>;
}

export default function Pagination({ total, page, pageSize, basePath, queryParams = {} }: PaginationProps) {
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= 1) return null;

  function buildUrl(p: number) {
    const params = new URLSearchParams({ ...queryParams, page: String(p) });
    return `${basePath}?${params.toString()}`;
  }

  const maxPages = 5;
  const pages = Array.from({ length: Math.min(totalPages, maxPages) }, (_, i) => {
    if (totalPages <= maxPages) return i + 1;
    if (page <= 3) return i + 1;
    if (page >= totalPages - 2) return totalPages - (maxPages - 1) + i;
    return page - 2 + i;
  });

  return (
    <nav className="flex items-center justify-center gap-0.5 sm:gap-1 mt-8" aria-label="التنقل بين الصفحات">
      <a
        href={page > 1 ? buildUrl(page - 1) : undefined}
        className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg border transition-colors ${
          page <= 1
            ? "border-border text-muted-foreground cursor-not-allowed opacity-50"
            : "border-border hover:bg-muted text-foreground"
        }`}
        aria-disabled={page <= 1}
      >
        <ChevronRight className="w-4 h-4" />
      </a>

      {pages.map((p) => (
        <a
          key={p}
          href={buildUrl(p)}
          className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg border text-sm font-medium transition-colors ${
            p === page
              ? "bg-primary text-primary-foreground border-primary"
              : "border-border hover:bg-muted text-foreground"
          }`}
          aria-current={p === page ? "page" : undefined}
        >
          {p}
        </a>
      ))}

      <a
        href={page < totalPages ? buildUrl(page + 1) : undefined}
        className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg border transition-colors ${
          page >= totalPages
            ? "border-border text-muted-foreground cursor-not-allowed opacity-50"
            : "border-border hover:bg-muted text-foreground"
        }`}
        aria-disabled={page >= totalPages}
      >
        <ChevronLeft className="w-4 h-4" />
      </a>
    </nav>
  );
}
