import { ChevronLeft, ChevronRight } from "lucide-react";

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
};

export function Pagination({ currentPage, totalPages, onPageChange, className = "" }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)
    .filter((page) => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1);

  return (
    <nav aria-label="Pagination" className={`flex flex-wrap items-center justify-center gap-1.5 ${className}`}>
      <button
        type="button"
        aria-label="Previous page"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="inline-flex h-10 items-center gap-1 rounded-lg border border-stayease-border bg-white px-3 text-sm text-stayease-ink transition hover:bg-stayease-canvas disabled:cursor-not-allowed disabled:opacity-45"
      >
        <ChevronLeft aria-hidden="true" size={16} /> <span className="hidden sm:inline">Previous</span>
      </button>
      {pages.map((page, index) => {
        const previous = pages[index - 1];
        return (
          <span key={page} className="contents">
            {previous && page - previous > 1 && <span aria-hidden="true" className="px-1 text-sm text-stayease-ink/55">…</span>}
            <button
              type="button"
              aria-label={`Page ${page}`}
              aria-current={page === currentPage ? "page" : undefined}
              onClick={() => onPageChange(page)}
              className={`h-10 min-w-10 rounded-lg border px-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary focus-visible:ring-offset-2 ${page === currentPage ? "border-stayease-primary bg-stayease-primary text-white" : "border-stayease-border bg-white text-stayease-ink hover:bg-stayease-canvas"}`}
            >
              {page}
            </button>
          </span>
        );
      })}
      <button
        type="button"
        aria-label="Next page"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="inline-flex h-10 items-center gap-1 rounded-lg border border-stayease-border bg-white px-3 text-sm text-stayease-ink transition hover:bg-stayease-canvas disabled:cursor-not-allowed disabled:opacity-45"
      >
        <span className="hidden sm:inline">Next</span> <ChevronRight aria-hidden="true" size={16} />
      </button>
    </nav>
  );
}
