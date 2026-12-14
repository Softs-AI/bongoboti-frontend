import Link from "next/link";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

/** Server-rendered pagination: plain links, so every page is crawlable. */
const BlogPagination = ({
  page,
  totalPages,
  hrefFor,
}: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}) => {
  if (totalPages <= 1) return null;

  const pages: (number | "…")[] = [];
  for (let n = 1; n <= totalPages; n += 1) {
    if (n === 1 || n === totalPages || Math.abs(n - page) <= 1) pages.push(n);
    else if (pages[pages.length - 1] !== "…") pages.push("…");
  }

  const base =
    "inline-flex h-10 min-w-[2.5rem] items-center justify-center rounded-full px-3 text-sm font-medium transition";

  return (
    <nav aria-label="Blog pages" className="mt-12 flex items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link
          href={hrefFor(page - 1)}
          rel="prev"
          className={`${base} border border-[#eddadf] text-gray-700 hover:border-[#8a1538] hover:text-[#8a1538]`}
        >
          <FiChevronLeft className="h-4 w-4" />
          <span className="ml-1 hidden sm:inline">Previous</span>
        </Link>
      ) : null}
      {pages.map((n, index) =>
        n === "…" ? (
          <span key={`gap-${index}`} className="px-1 text-gray-400">
            …
          </span>
        ) : (
          <Link
            key={n}
            href={hrefFor(n)}
            aria-current={n === page ? "page" : undefined}
            className={`${base} ${
              n === page
                ? "bg-[#8a1538] text-white"
                : "text-gray-700 hover:bg-[#faf3f5] hover:text-[#8a1538]"
            }`}
          >
            {n}
          </Link>
        ),
      )}
      {page < totalPages ? (
        <Link
          href={hrefFor(page + 1)}
          rel="next"
          className={`${base} border border-[#eddadf] text-gray-700 hover:border-[#8a1538] hover:text-[#8a1538]`}
        >
          <span className="mr-1 hidden sm:inline">Next</span>
          <FiChevronRight className="h-4 w-4" />
        </Link>
      ) : null}
    </nav>
  );
};

export default BlogPagination;
