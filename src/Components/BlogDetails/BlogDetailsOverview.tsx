import AuthorAvatar from "@/Components/Blogs/AuthorAvatar";
import BlogCard from "@/Components/Blogs/BlogCard";
import Breadcrumbs from "@/Components/ReusableComponents/Breadcrumbs/Breadcrumbs";
import type {
  AuthorDetails,
  BlogRelatedProduct,
  SingleBlogDetails,
} from "@/services/blogServices";
import {
  authorHref,
  blogImage,
  discountPercent,
  formatBlogDate,
  prepareArticle,
  SITE_URL,
  taka,
} from "@/utils/blogFormat";
import Image from "next/image";
import Link from "next/link";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { FiCalendar, FiCheckCircle, FiClock, FiGlobe, FiRefreshCw, FiShield } from "react-icons/fi";
import ReadingProgress from "./ReadingProgress";
import ShareButtons from "./ShareButtons";
import TableOfContents from "./TableOfContents";
import ViewTracker from "./ViewTracker";
import { banglaFont } from "@/utils/articleFont";

interface Props {
  data: SingleBlogDetails;
  relatedBlogs?: SingleBlogDetails[];
}

const ARTICLE_ID = "article-body";

/** Updated on a different day than published: worth telling the reader. */
const wasUpdated = (blog: SingleBlogDetails) =>
  blog.contentUpdatedAt &&
  blog.publishedAt &&
  new Date(blog.contentUpdatedAt).getTime() - new Date(blog.publishedAt).getTime() >
    24 * 60 * 60 * 1000;

const SocialLinks = ({ author }: { author: AuthorDetails }) => {
  const links = [
    { href: author.facebookUrl, label: "Facebook", icon: <FaFacebookF className="h-3.5 w-3.5" /> },
    { href: author.instagramUrl, label: "Instagram", icon: <FaInstagram className="h-3.5 w-3.5" /> },
    { href: author.linkedInUrl, label: "LinkedIn", icon: <FaLinkedinIn className="h-3.5 w-3.5" /> },
    { href: author.twitterUrl, label: "X", icon: <FaXTwitter className="h-3.5 w-3.5" /> },
    { href: author.youtubeUrl, label: "YouTube", icon: <FaYoutube className="h-3.5 w-3.5" /> },
    { href: author.websiteUrl, label: "Website", icon: <FiGlobe className="h-3.5 w-3.5" /> },
  ].filter((link) => link.href);
  if (!links.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer me"
          aria-label={`${author.name} on ${link.label}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-gray-600 ring-1 ring-[#eddadf] transition hover:bg-[#8a1538] hover:text-white hover:ring-[#8a1538]"
        >
          {link.icon}
        </a>
      ))}
    </div>
  );
};

const ProductCard = ({ product }: { product: BlogRelatedProduct }) => {
  const off = discountPercent(product.price, product.discountPrice);
  const inStock = product.isAvailable !== false && Number(product.availableQuantity ?? 1) > 0;
  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex gap-3 rounded-2xl border border-[#eddadf] bg-white p-2.5 transition hover:border-[#8a1538] hover:shadow-md"
    >
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#faf3f5]">
        <Image
          src={blogImage(product.mainImageUrl)}
          alt={product.mainImageAlt || product.name}
          fill
          sizes="80px"
          className="object-contain p-1 transition duration-300 group-hover:scale-105"
        />
        {off ? (
          <span className="absolute left-1 top-1 rounded-md bg-red-500 px-1 py-px text-[10px] font-bold text-white">
            -{off}%
          </span>
        ) : null}
      </div>
      <div className="min-w-0 flex-1 py-0.5">
        {product.brand ? (
          <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-[#8a1538]">
            {product.brand}
          </p>
        ) : null}
        <p className="line-clamp-2 text-sm font-medium leading-snug text-gray-900 group-hover:text-[#8a1538]">
          {product.name}
        </p>
        <p className="mt-1 flex items-baseline gap-1.5">
          <span className="text-sm font-bold text-gray-900">{taka(product.discountPrice)}</span>
          {off ? (
            <span className="text-xs text-gray-400 line-through">{taka(product.price)}</span>
          ) : null}
          {!inStock ? (
            <span className="ml-auto text-[11px] font-medium text-gray-500">
              {product.isPreOrder ? "Pre-order" : "Out of stock"}
            </span>
          ) : null}
        </p>
      </div>
    </Link>
  );
};

const AuthorBox = ({
  author,
  label,
}: {
  author: AuthorDetails;
  label: string;
}) => (
  <div className="flex flex-col gap-4 rounded-3xl border border-[#eddadf] bg-gradient-to-br from-[#faf3f5] to-white p-5 sm:flex-row md:p-6">
    <Link href={authorHref(author)} className="shrink-0">
      <AuthorAvatar author={author} size={72} />
    </Link>
    <div className="min-w-0 flex-1">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8a1538]">{label}</p>
      <Link
        href={authorHref(author)}
        className="mt-1 inline-block text-lg font-bold text-gray-900 hover:text-[#8a1538]"
      >
        {author.name}
      </Link>
      {author.designation || author.credentials ? (
        <p className="text-sm text-gray-600">
          {[author.designation, author.credentials].filter(Boolean).join(" · ")}
        </p>
      ) : null}
      {author.bio ? (
        <p className="mt-3 text-sm leading-relaxed text-gray-700">{author.bio}</p>
      ) : null}
      {author.expertise?.length ? (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {author.expertise.map((topic) => (
            <li
              key={topic}
              className="rounded-full bg-white px-2.5 py-1 text-xs text-gray-600 ring-1 ring-[#eddadf]"
            >
              {topic}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <SocialLinks author={author} />
        <Link
          href={authorHref(author)}
          className="text-sm font-semibold text-[#8a1538] hover:underline"
        >
          More from {author.name.split(" ")[0]} →
        </Link>
      </div>
    </div>
  </div>
);

const BlogDetailsOverview = ({ data: blog, relatedBlogs = [] }: Props) => {
  const url = `${SITE_URL}/blogs/${blog.slug}`;
  const { sections, toc } = prepareArticle(blog.descriptions ?? []);
  const author = blog.authorDetails;
  const reviewer = blog.reviewedBy;
  const products = blog.relatedProducts ?? [];
  const faqs = blog.faqs ?? [];
  const takeaways = blog.keyTakeaways ?? [];

  return (
    <>
      <ReadingProgress targetId={ARTICLE_ID} />
      <ViewTracker slug={blog.slug} />

      <article className={`blog-article pb-16 ${banglaFont.variable}`}>
        {/* ---------------------------------------------------------- header */}
        <header className="bg-gradient-to-b from-[#faf3f5] to-white">
          <div className="container mx-auto px-4 pb-8 pt-4 md:pb-10 md:pt-6">
            <Breadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: "Blog", href: "/blogs" },
                ...(blog.category?.slug
                  ? [{ label: blog.category.name, href: `/blogs?category=${blog.category.slug}` }]
                  : []),
                { label: blog.title },
              ]}
            />

            <div className="mx-auto mt-8 max-w-3xl text-center md:mt-12">
              {blog.category?.slug ? (
                <Link
                  href={`/blogs?category=${blog.category.slug}`}
                  className="inline-block rounded-full bg-[#8a1538]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#6b1030] hover:bg-[#8a1538]/20"
                >
                  {blog.category.name}
                </Link>
              ) : null}
              <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-gray-900 md:text-5xl md:leading-[1.15]">
                {blog.title}
              </h1>
              {blog.subtitle ? (
                <p className="mt-4 text-lg leading-relaxed text-gray-600 md:text-xl">{blog.subtitle}</p>
              ) : null}

              {/* byline */}
              <div className="mt-7 flex flex-col items-center gap-4">
                <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
                  {author ? (
                    <Link href={authorHref(author)} className="group flex items-center gap-2.5 text-left">
                      <AuthorAvatar author={author} size={44} />
                      <span>
                        <span className="block text-sm font-semibold text-gray-900 group-hover:text-[#8a1538]">
                          By {author.name}
                        </span>
                        {author.designation ? (
                          <span className="block text-xs text-gray-500">{author.designation}</span>
                        ) : null}
                      </span>
                    </Link>
                  ) : null}
                  {reviewer ? (
                    <Link href={authorHref(reviewer)} className="group flex items-center gap-2.5 text-left">
                      <span className="relative">
                        <AuthorAvatar author={reviewer} size={44} />
                        <FiShield className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-emerald-500 p-0.5 text-white ring-2 ring-white" />
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-gray-900 group-hover:text-[#8a1538]">
                          Reviewed by {reviewer.name}
                        </span>
                        {reviewer.designation ? (
                          <span className="block text-xs text-gray-500">{reviewer.designation}</span>
                        ) : null}
                      </span>
                    </Link>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-gray-500">
                  <span className="inline-flex items-center gap-1.5">
                    <FiCalendar className="h-3.5 w-3.5" />
                    <time dateTime={blog.publishedAt}>{formatBlogDate(blog.publishedAt)}</time>
                  </span>
                  {wasUpdated(blog) ? (
                    <span className="inline-flex items-center gap-1.5">
                      <FiRefreshCw className="h-3.5 w-3.5" />
                      Updated <time dateTime={blog.contentUpdatedAt}>{formatBlogDate(blog.contentUpdatedAt)}</time>
                    </span>
                  ) : null}
                  <span className="inline-flex items-center gap-1.5">
                    <FiClock className="h-3.5 w-3.5" />
                    {blog.readingTime || 1} min read
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* ----------------------------------------------------------- cover */}
        <div className="container mx-auto px-4">
          <figure className="mx-auto max-w-5xl">
            <div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-[#faf3f5] shadow-sm">
              <Image
                src={blogImage(blog.image)}
                alt={blog.imageAlt || blog.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-cover"
              />
            </div>
          </figure>
        </div>

        {/* ------------------------------------------------------------ body */}
        <div className="container mx-auto mt-10 px-4 md:mt-14">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div id={ARTICLE_ID} className="min-w-0">
              <div className="mx-auto max-w-[720px]">
                {/* lede */}
                <p className="mb-8 border-l-4 border-[#8a1538] pl-5 text-lg leading-relaxed text-gray-700 md:text-xl">
                  {blog.brief}
                </p>

                <TableOfContents items={toc} variant="inline" />

                {takeaways.length ? (
                  <aside
                    aria-label="Key takeaways"
                    className="mb-10 rounded-3xl border border-emerald-100 bg-emerald-50/60 p-5 md:p-6"
                  >
                    <p className="mb-3 text-sm font-bold uppercase tracking-wider text-emerald-800">
                      Key takeaways
                    </p>
                    <ul className="space-y-2.5">
                      {takeaways.map((point) => (
                        <li key={point} className="flex gap-2.5 text-[15px] leading-relaxed text-gray-800">
                          <FiCheckCircle className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </aside>
                ) : null}

                {sections.map((section, index) => (
                  <section key={section._id ?? index} className="article-section">
                    {section.content ? (
                      <div
                        className="article-content"
                        dangerouslySetInnerHTML={{ __html: section.content }}
                      />
                    ) : null}
                    {section.image ? (
                      <figure className="my-8">
                        <Image
                          src={blogImage(section.image)}
                          alt={section.imageAlt || section.imageCaption || blog.title}
                          width={1200}
                          height={800}
                          sizes="(max-width: 768px) 100vw, 720px"
                          className="h-auto w-full rounded-2xl"
                        />
                        {section.imageCaption ? (
                          <figcaption className="mt-2 text-center text-sm text-gray-500">
                            {section.imageCaption}
                          </figcaption>
                        ) : null}
                      </figure>
                    ) : null}
                  </section>
                ))}

                {/* FAQ */}
                {faqs.length ? (
                  <section aria-labelledby="faq-heading" className="mt-12">
                    <h2 id="faq-heading" className="mb-4 text-2xl font-bold text-gray-900">
                      Frequently asked questions
                    </h2>
                    <div className="divide-y divide-[#eddadf] overflow-hidden rounded-2xl border border-[#eddadf] bg-white">
                      {faqs.map((faq, index) => (
                        <details key={faq.question} className="group" open={index === 0}>
                          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-gray-900 hover:bg-[#faf3f5] [&::-webkit-details-marker]:hidden">
                            {faq.question}
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#8a1538]/10 text-[#8a1538] transition group-open:rotate-45">
                              +
                            </span>
                          </summary>
                          <p className="whitespace-pre-line px-5 pb-5 text-[15px] leading-relaxed text-gray-700">
                            {faq.answer}
                          </p>
                        </details>
                      ))}
                    </div>
                  </section>
                ) : null}

                {/* tags + share */}
                <div className="mt-12 flex flex-col gap-5 border-t border-[#eddadf] pt-6 sm:flex-row sm:items-center sm:justify-between">
                  {blog.tags?.length ? (
                    <ul className="flex flex-wrap gap-2" aria-label="Tags">
                      {blog.tags.map((tag) => (
                        <li key={tag}>
                          <Link
                            href={`/blogs?tag=${encodeURIComponent(tag)}`}
                            className="inline-flex rounded-full bg-[#faf3f5] px-3 py-1 text-sm text-gray-700 ring-1 ring-[#eddadf] hover:text-[#8a1538] hover:ring-[#8a1538]"
                          >
                            #{tag}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span />
                  )}
                  <ShareButtons url={url} title={blog.title} />
                </div>

                {/* products, on small screens (the sidebar has them on desktop) */}
                {products.length ? (
                  <section aria-label="Shop this article" className="mt-10 lg:hidden">
                    <h2 className="mb-4 text-lg font-bold text-gray-900">Shop this article</h2>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {products.map((product) => (
                        <ProductCard key={product._id} product={product} />
                      ))}
                    </div>
                  </section>
                ) : null}

                {/* author + reviewer */}
                <div className="mt-12 space-y-4">
                  {author ? <AuthorBox author={author} label="Written by" /> : null}
                  {reviewer && reviewer._id !== author?._id ? (
                    <AuthorBox author={reviewer} label="Fact-checked by" />
                  ) : null}
                </div>

                <p className="mt-6 text-xs leading-relaxed text-gray-500">
                  This article is for general information only.
                </p>
              </div>
            </div>

            {/* ------------------------------------------------------ sidebar */}
            <aside className="hidden lg:block">
              <div className="sticky top-32 space-y-8">
                <TableOfContents items={toc} />
                {products.length ? (
                  <section aria-label="Shop this article">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">
                      Shop this article
                    </p>
                    <div className="space-y-3">
                      {products.slice(0, 4).map((product) => (
                        <ProductCard key={product._id} product={product} />
                      ))}
                    </div>
                  </section>
                ) : null}
                <div>
                  <ShareButtons url={url} title={blog.title} />
                </div>
              </div>
            </aside>
          </div>
        </div>
      </article>

      {/* ------------------------------------------------------ keep reading */}
      {relatedBlogs.length ? (
        <section aria-labelledby="related-heading" className="border-t border-[#eddadf] bg-[#faf3f5]/60 py-14">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-6xl">
              <div className="mb-6 flex items-end justify-between gap-4">
                <h2 id="related-heading" className="text-2xl font-bold text-gray-900">
                  Keep reading
                </h2>
                <Link href="/blogs" className="text-sm font-semibold text-[#8a1538] hover:underline">
                  All articles →
                </Link>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {relatedBlogs.slice(0, 3).map((related) => (
                  <BlogCard key={related._id} blog={related} />
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
};

export default BlogDetailsOverview;
