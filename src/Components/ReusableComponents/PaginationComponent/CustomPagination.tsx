import React from "react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  handlePageChange: (page: number) => void;
}

const getPageNumbers = (current: number, total: number) => {
  const delta = 1; // neighbors
  const range: number[] = [];
  const rangeWithDots: (number | string)[] = [];
  let l: number | undefined = undefined;

  for (let i = 1; i <= total; i++) {
    if (
      i === 1 ||
      i === total ||
      (i >= current - delta && i <= current + delta)
    ) {
      range.push(i);
    }
  }

  for (let i of range) {
    if (l !== undefined) {
      if (i - l === 2) {
        rangeWithDots.push(l + 1);
      } else if (i - l > 2) {
        rangeWithDots.push("...");
      }
    }
    rangeWithDots.push(i);
    l = i;
  }

  return rangeWithDots;
};

/** The card button's long thin arrow; it draws out when pointed at. */
const LongArrow = ({ back = false }: { back?: boolean }) => (
  <svg
    className={`pager-arrow ${back ? "rotate-180" : ""}`}
    viewBox="0 0 22 10"
    width="22"
    height="10"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M1 5h20" />
    <path d="m17 1 4 4-4 4" />
  </svg>
);

/**
 * Pages strung on a zari thread: gold as far as the current page, pale after
 * it, so the row also shows how far along the list you are.
 */
const CustomPagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  handlePageChange,
}) => {
  const pageNumbers = getPageNumbers(currentPage, totalPages);

  return (
    <nav aria-label="Pages" className="pager">
      <button
        type="button"
        aria-label="Previous page"
        onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage <= 1}
        className="pager-step"
      >
        <LongArrow back />
        <span className="max-sm:hidden">Previous</span>
      </button>

      <ol className="pager-thread">
        {pageNumbers.map((p, idx) => {
          const isGap = p === "...";
          // A gap is behind us only when the page after it is, too.
          const passed = isGap
            ? Number(pageNumbers[idx + 1]) <= currentPage
            : Number(p) <= currentPage;
          return (
            <li key={isGap ? `gap-${idx}` : p} data-passed={passed}>
              {isGap ? (
                <span className="pager-gap" aria-hidden>
                  …
                </span>
              ) : (
                <button
                  type="button"
                  aria-label={`Page ${p}`}
                  aria-current={currentPage === p ? "page" : undefined}
                  onClick={() => handlePageChange(Number(p))}
                  className="pager-page"
                >
                  {p}
                </button>
              )}
            </li>
          );
        })}
      </ol>

      <button
        type="button"
        aria-label="Next page"
        onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage >= totalPages}
        className="pager-step"
      >
        <span className="max-sm:hidden">Next</span>
        <LongArrow />
      </button>
    </nav>
  );
};

export default CustomPagination;
