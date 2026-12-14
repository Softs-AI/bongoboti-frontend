import Breadcrumbs from "@/Components/ReusableComponents/Breadcrumbs/Breadcrumbs";
import type {
  BlogTag,
  BlogsResponse,
  SingleBlogCategory,
  SingleBlogDetails,
} from "@/services/blogServices";
import Link from "next/link";
import { FiSearch, FiX } from "react-icons/fi";
import BlogCard from "./BlogCard";
import BlogPagination from "./BlogPagination";

interface Props {
  data: BlogsResponse | null;
  categories: SingleBlogCategory[];
  tags: BlogTag[];
  page: number;
  category?: string;
  tag?: string;
  q?: string;
}

export const blogListHref = ({
  page,
  category,
  tag,
  q,
}: {
  page?: number;
  category?: string;
  tag?: string;
  q?: string;
}) => {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (tag) params.set("tag", tag);
  if (q) params.set("q", q);
  if (page && page > 1) params.set("page", String(page));
  const query = params.toString();
  return `/blogs${query ? `?${query}` : ""}`;
};

const BlogsOverview = ({ data, categories, tags, page, category, tag, q }: Props) => {
  const posts = data?.results ?? [];
  const isFiltered = Boolean(category || tag || q);
  const activeCategory = categories.find((c) => c.slug === category);

  // The unfiltered first page opens with a magazine-style lead.
  const showLead = !isFiltered && page === 1 && posts.length >= 3;
  const lead: SingleBlogDetails | undefined = showLead ? posts[0] : undefined;
  const sideStories = showLead ? posts.slice(1, 4) : [];
  const grid = showLead ? posts.slice(4) : posts;

  const heading = q
    ? `Results for “${q}”`
    : tag
      ? `#${tag}`
      : activeCategory
        ? activeCategory.name
        : "The Bongoboti Journal";
  const subheading = q
    ? `${data?.count ?? 0} article${data?.count === 1 ? "" : "s"} found`
    : activeCategory?.brief ||
      (tag
        ? `Articles tagged ${tag}`
        : "Saree buying guides, styling ideas and stories of Bengal's weaves — written by our team.");

  return (
    <div className="bg-gradient-to-b from-[#faf3f5] to-white">
      <div className="container mx-auto px-4 pb-16 pt-4 md:pt-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Blog", href: isFiltered ? "/blogs" : undefined },
            ...(isFiltered ? [{ label: heading.replace(/[“”]/g, "") }] : []),
          ]}
        />

        {/* header */}
        <header className="mx-auto mb-8 mt-6 max-w-3xl text-center md:mb-10 md:mt-10">
          {!isFiltered ? (
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#8a1538]">
              Beauty tips &amp; guides
            </p>
          ) : null}
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 md:text-5xl">
            {heading}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-gray-600 md:text-base">
            {subheading}
          </p>

          <form action="/blogs" method="get" role="search" className="relative mx-auto mt-6 max-w-lg">
            <FiSearch className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search articles, ingredients, fabrics…"
              aria-label="Search articles"
              className="h-12 w-full rounded-full border border-[#eddadf] bg-white pl-11 pr-28 text-sm shadow-sm outline-none transition focus:border-[#8a1538] focus:ring-4 focus:ring-[#8a1538]/10"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 h-9 rounded-full bg-[#8a1538] px-5 text-sm font-semibold text-white transition hover:bg-[#850f2c]"
            >
              Search
            </button>
          </form>
        </header>

        {/* categories */}
        {categories.some((c) => c.count > 0) ? (
          <nav aria-label="Blog categories" className="mb-8 md:mb-10">
            <ul className="scrollbar-hide -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:justify-center md:px-0">
              <li>
                <Link
                  href="/blogs"
                  className={`inline-flex whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
                    !category
                      ? "bg-gray-900 text-white"
                      : "border border-[#eddadf] bg-white text-gray-700 hover:border-[#8a1538] hover:text-[#8a1538]"
                  }`}
                >
                  All articles
                </Link>
              </li>
              {categories
                .filter((c) => c.count > 0)
                .map((c) => (
                  <li key={c._id}>
                    <Link
                      href={blogListHref({ category: c.slug })}
                      aria-current={category === c.slug ? "page" : undefined}
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
                        category === c.slug
                          ? "bg-gray-900 text-white"
                          : "border border-[#eddadf] bg-white text-gray-700 hover:border-[#8a1538] hover:text-[#8a1538]"
                      }`}
                    >
                      {c.name}
                      <span
                        className={`text-xs ${category === c.slug ? "text-white/70" : "text-gray-400"}`}
                      >
                        {c.count}
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
          </nav>
        ) : null}

        {isFiltered ? (
          <div className="mb-6 flex justify-center">
            <Link
              href="/blogs"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-gray-600 ring-1 ring-[#eddadf] hover:text-[#8a1538]"
            >
              <FiX className="h-3.5 w-3.5" /> Clear filters
            </Link>
          </div>
        ) : null}

        {posts.length === 0 ? (
          <div className="mx-auto max-w-md rounded-3xl border border-dashed border-[#eddadf] bg-white px-6 py-16 text-center">
            <p className="text-lg font-semibold text-gray-900">No articles found</p>
            <p className="mt-2 text-sm text-gray-600">
              Try another search or browse all articles.
            </p>
            <Link
              href="/blogs"
              className="mt-5 inline-block rounded-full bg-[#8a1538] px-5 py-2 text-sm font-semibold text-white"
            >
              View all articles
            </Link>
          </div>
        ) : (
          <>
            {/* lead story + side stories */}
            {lead ? (
              <section aria-label="Featured articles" className="mb-14 grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <BlogCard blog={lead} variant="featured" priority headingLevel="h2" />
                </div>
                <div className="flex flex-col gap-2 rounded-3xl border border-[#eddadf] bg-white p-3 lg:col-span-4">
                  <p className="px-2 pb-1 pt-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#8a1538]">
                    Editor&apos;s picks
                  </p>
                  {sideStories.map((blog) => (
                    <BlogCard key={blog._id} blog={blog} variant="list" headingLevel="h2" />
                  ))}
                </div>
              </section>
            ) : null}

            {grid.length ? (
              <section aria-label="Latest articles">
                {lead ? (
                  <div className="mb-6 flex items-end justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">Latest articles</h2>
                    <span className="text-sm text-gray-500">
                      {data?.count ?? posts.length} articles
                    </span>
                  </div>
                ) : null}
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {grid.map((blog, index) => (
                    <BlogCard
                      key={blog._id}
                      blog={blog}
                      priority={!lead && index < 3}
                      headingLevel={lead ? "h3" : "h2"}
                    />
                  ))}
                </div>
              </section>
            ) : null}

            <BlogPagination
              page={page}
              totalPages={data?.totalPages ?? 1}
              hrefFor={(n) => blogListHref({ page: n, category, tag, q })}
            />
          </>
        )}

        {/* popular topics */}
        {tags.length ? (
          <section aria-label="Popular topics" className="mt-16 rounded-3xl bg-[#faf3f5] p-6 md:p-8">
            <h2 className="mb-4 text-lg font-bold text-gray-900">Popular topics</h2>
            <ul className="flex flex-wrap gap-2">
              {tags.slice(0, 24).map((t) => (
                <li key={t.name}>
                  <Link
                    href={blogListHref({ tag: t.name })}
                    className={`inline-flex rounded-full px-3 py-1.5 text-sm transition ${
                      tag?.toLowerCase() === t.name.toLowerCase()
                        ? "bg-[#8a1538] text-white"
                        : "bg-white text-gray-700 ring-1 ring-[#eddadf] hover:text-[#8a1538] hover:ring-[#8a1538]"
                    }`}
                  >
                    #{t.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
};

export default BlogsOverview;
