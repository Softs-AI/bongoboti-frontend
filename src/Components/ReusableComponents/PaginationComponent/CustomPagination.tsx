import React, { useState } from "react";
import { GoArrowLeft, GoArrowRight } from "react-icons/go";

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

const CustomPagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  handlePageChange,
}) => {
  const maxVisiblePages = 4;
  const [pageRange, setPageRange] = useState({
    start: 1,
    end: Math.min(maxVisiblePages, totalPages),
  });

  // keep your previous range-nav handlers (optional, retained to preserve UX when using range jumping)
  const goToNextRange = () => {
    const newStart = pageRange.end + 1;
    setPageRange({
      start: newStart,
      end: Math.min(pageRange.end + maxVisiblePages, totalPages),
    });
  };

  const goToPreviousRange = () => {
    const newEnd = pageRange.start - 1;
    setPageRange({
      start: Math.max(pageRange.start - maxVisiblePages, 1),
      end: newEnd,
    });
  };

  // compute pages using improved algorithm (shows neighbors + first/last with dots)
  const pageNumbers = getPageNumbers(currentPage, totalPages);

  return (
    <div className="mb-4 mt-8 flex items-center justify-center">
      <nav className="flex items-center">
        <button
          aria-label="previousPage"
          onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className={`mr-2 flex h-[38px] w-[38px] items-center justify-center rounded-full text-2xl sm:mr-3 sm:h-[48px] sm:w-[48px] ${
            currentPage === 1
              ? "cursor-not-allowed bg-gray-200 text-gray-400"
              : "bg-primary text-white hover:bg-gray-400"
          }`}
        >
          <GoArrowLeft />
        </button>

        <div className="flex items-center gap-1 rounded-full bg-gray-200 px-3 py-2 sm:gap-2 sm:px-4">
          {/* render generated page numbers (with dots) while preserving original styling */}
          {pageNumbers.map((p, idx) =>
            p === "..." ? (
              <span
                key={`dots-${idx}`}
                className="flex h-8 w-8 select-none items-center justify-center text-sm text-gray-600 sm:h-10 sm:w-10"
              >
                ...
              </span>
            ) : (
              <button
                key={p as number}
                onClick={() => handlePageChange(Number(p))}
                className={`flex h-8 w-8 items-center justify-center rounded-full bg-gray-300 text-sm font-normal text-gray-800 sm:h-10 sm:w-10 ${
                  currentPage === p
                    ? "bg-primary text-white"
                    : "hover:bg-gray-400"
                }`}
              >
                {p}
              </button>
            ),
          )}
        </div>

        <button
          aria-label="nextPage"
          onClick={() =>
            handlePageChange(Math.min(totalPages, currentPage + 1))
          }
          disabled={currentPage === totalPages}
          className={`ml-2 flex h-[38px] w-[38px] items-center justify-center rounded-full text-2xl sm:ml-3 sm:h-[48px] sm:w-[48px] ${
            currentPage === totalPages
              ? "cursor-not-allowed bg-gray-200 text-gray-400"
              : "bg-primary text-white hover:bg-gray-400"
          }`}
        >
          <GoArrowRight />
        </button>
      </nav>
    </div>
  );
};

export default CustomPagination;
