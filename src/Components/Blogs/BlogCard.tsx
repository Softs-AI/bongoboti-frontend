import type { SingleBlogDetails } from "@/services/blogServices";
import { blogImage, formatBlogDate } from "@/utils/blogFormat";
import Image from "next/image";
import Link from "next/link";
import { FiClock } from "react-icons/fi";
import AuthorAvatar from "./AuthorAvatar";

type Variant = "grid" | "featured" | "list" | "mini";

const Meta = ({
  blog,
  light = false,
  withAuthor = true,
}: {
  blog: SingleBlogDetails;
  light?: boolean;
  withAuthor?: boolean;
}) => (
  <div
    className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-xs ${
      light ? "text-white/85" : "text-gray-500"
    }`}
  >
    {withAuthor && blog.authorDetails ? (
      <span className="inline-flex items-center gap-1.5">
        <AuthorAvatar author={blog.authorDetails} size={20} />
        <span className={`font-medium ${light ? "text-white" : "text-gray-700"}`}>
          {blog.authorDetails.name}
        </span>
      </span>
    ) : null}
    <time dateTime={blog.publishedAt}>{formatBlogDate(blog.publishedAt)}</time>
    <span className="inline-flex items-center gap-1">
      <FiClock className="h-3 w-3" aria-hidden />
      {blog.readingTime || 1} min read
    </span>
  </div>
);

const CategoryPill = ({
  blog,
  light = false,
}: {
  blog: SingleBlogDetails;
  light?: boolean;
}) =>
  blog.category?.name ? (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
        light
          ? "bg-white/90 text-[#6b1030]"
          : "bg-[#8a1538]/10 text-[#6b1030]"
      }`}
    >
      {blog.category.name}
    </span>
  ) : null;

/**
 * A post teaser. The whole card is one link (to the post); the author name is
 * plain text inside it, since links can't be nested.
 */
const BlogCard = ({
  blog,
  variant = "grid",
  priority = false,
  headingLevel = "h3",
}: {
  blog: SingleBlogDetails;
  variant?: Variant;
  priority?: boolean;
  headingLevel?: "h2" | "h3";
}) => {
  const Heading = headingLevel;
  const href = `/blogs/${blog.slug}`;
  const alt = blog.imageAlt || blog.title;

  if (variant === "featured") {
    return (
      <Link
        href={href}
        className="group relative block h-full min-h-[320px] overflow-hidden rounded-3xl bg-gray-900 md:min-h-[460px]"
      >
        <Image
          src={blogImage(blog.image)}
          alt={alt}
          fill
          priority={priority}
          sizes="(max-width: 1024px) 100vw, 66vw"
          className="object-cover opacity-90 transition duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 md:p-8">
          <div className="mb-3 flex items-center gap-2">
            <span className="rounded-full bg-[#8a1538] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
              Featured
            </span>
            <CategoryPill blog={blog} light />
          </div>
          <Heading className="mb-2 line-clamp-3 text-2xl font-bold leading-tight text-white md:text-4xl">
            {blog.title}
          </Heading>
          <p className="mb-4 line-clamp-2 max-w-2xl text-sm text-white/85 md:text-base">
            {blog.brief}
          </p>
          <Meta blog={blog} light />
        </div>
      </Link>
    );
  }

  if (variant === "list") {
    return (
      <Link
        href={href}
        className="group flex gap-4 rounded-2xl p-2 transition hover:bg-[#faf3f5]"
      >
        <div className="relative aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-xl bg-[#faf3f5] sm:w-36">
          <Image
            src={blogImage(blog.image)}
            alt={alt}
            fill
            sizes="144px"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        </div>
        <div className="min-w-0 py-1">
          <CategoryPill blog={blog} />
          <Heading className="mt-1.5 line-clamp-2 text-[15px] font-semibold leading-snug text-gray-900 group-hover:text-[#8a1538]">
            {blog.title}
          </Heading>
          <div className="mt-2">
            <Meta blog={blog} withAuthor={false} />
          </div>
        </div>
      </Link>
    );
  }

  if (variant === "mini") {
    return (
      <Link href={href} className="group flex gap-3">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#faf3f5]">
          <Image
            src={blogImage(blog.image)}
            alt={alt}
            fill
            sizes="64px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0">
          <p className="line-clamp-2 text-sm font-medium leading-snug text-gray-900 group-hover:text-[#8a1538]">
            {blog.title}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            {blog.readingTime || 1} min read
          </p>
        </div>
      </Link>
    );
  }

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#eddadf] bg-white transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#8a1538]/10">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#faf3f5]">
        <Image
          src={blogImage(blog.image)}
          alt={alt}
          fill
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3">
          <CategoryPill blog={blog} light />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4 md:p-5">
        <Heading className="mb-2 line-clamp-2 text-lg font-semibold leading-snug text-gray-900 group-hover:text-[#8a1538]">
          <Link href={href} className="after:absolute after:inset-0">
            {blog.title}
          </Link>
        </Heading>
        <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-gray-600">
          {blog.brief}
        </p>
        <div className="mt-auto border-t border-[#eddadf] pt-3">
          <Meta blog={blog} />
        </div>
      </div>
    </article>
  );
};

export default BlogCard;
