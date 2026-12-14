import AuthorAvatar from "@/Components/Blogs/AuthorAvatar";
import BlogCard from "@/Components/Blogs/BlogCard";
import BlogPagination from "@/Components/Blogs/BlogPagination";
import Breadcrumbs from "@/Components/ReusableComponents/Breadcrumbs/Breadcrumbs";
import type { GetBlogsOfAuthorResponse } from "@/services/blogServices";
import Link from "next/link";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { FiAward, FiBookOpen, FiGlobe, FiShield } from "react-icons/fi";

interface Props {
  data: GetBlogsOfAuthorResponse;
}

const AuthorPageBlogs = ({ data }: Props) => {
  const author = data.author;
  const posts = data.results ?? [];
  const socials = [
    { href: author.facebookUrl, label: "Facebook", icon: <FaFacebookF className="h-4 w-4" /> },
    { href: author.instagramUrl, label: "Instagram", icon: <FaInstagram className="h-4 w-4" /> },
    { href: author.linkedInUrl, label: "LinkedIn", icon: <FaLinkedinIn className="h-4 w-4" /> },
    { href: author.twitterUrl, label: "X", icon: <FaXTwitter className="h-4 w-4" /> },
    { href: author.youtubeUrl, label: "YouTube", icon: <FaYoutube className="h-4 w-4" /> },
    { href: author.websiteUrl, label: "Website", icon: <FiGlobe className="h-4 w-4" /> },
  ].filter((link) => link.href);

  const stats = [
    { label: "Articles", value: data.totalCount ?? 0, icon: <FiBookOpen className="h-4 w-4" /> },
    ...(data.reviewedCount
      ? [{ label: "Fact-checked", value: data.reviewedCount, icon: <FiShield className="h-4 w-4" /> }]
      : []),
    ...(data.totalViews >= 100
      ? [{ label: "Reads", value: data.totalViews.toLocaleString("en-US"), icon: <FiAward className="h-4 w-4" /> }]
      : []),
  ];

  return (
    <div className="bg-gradient-to-b from-[#faf3f5] to-white">
      <div className="container mx-auto px-4 pb-16 pt-4 md:pt-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Blog", href: "/blogs" },
            { label: author.name },
          ]}
        />

        {/* profile */}
        <section className="mx-auto mt-8 max-w-4xl overflow-hidden rounded-[28px] border border-[#eddadf] bg-white shadow-sm md:mt-10">
          <div className="h-24 bg-gradient-to-r from-[#e6c4cc] via-[#e55b7e] to-[#8a1538] md:h-32" />
          <div className="px-5 pb-7 md:px-10 md:pb-10">
            <div className="-mt-12 flex flex-col gap-5 md:-mt-14 md:flex-row md:items-end md:justify-between">
              <div className="flex flex-col items-center gap-3 text-center md:flex-row md:items-end md:gap-5 md:text-left">
                <AuthorAvatar author={author} size={112} className="ring-4" />
                <div className="md:pb-1">
                  <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">{author.name}</h1>
                  {author.designation || author.credentials ? (
                    <p className="mt-1 text-sm text-gray-600 md:text-base">
                      {[author.designation, author.credentials].filter(Boolean).join(" · ")}
                    </p>
                  ) : (
                    <p className="mt-1 text-sm text-gray-600">Writer at Bongoboti</p>
                  )}
                </div>
              </div>
              {socials.length ? (
                <div className="flex justify-center gap-2 md:pb-2">
                  {socials.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer me"
                      aria-label={`${author.name} on ${link.label}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#faf3f5] text-gray-700 ring-1 ring-[#eddadf] transition hover:bg-[#8a1538] hover:text-white hover:ring-[#8a1538]"
                    >
                      {link.icon}
                    </a>
                  ))}
                </div>
              ) : null}
            </div>

            {author.bio ? (
              <p className="mt-6 whitespace-pre-line text-[15px] leading-relaxed text-gray-700 md:text-base">
                {author.bio}
              </p>
            ) : null}

            <div className="mt-6 flex flex-col gap-5 border-t border-[#eddadf] pt-6 md:flex-row md:items-center md:justify-between">
              <dl className="flex flex-wrap justify-center gap-3 md:justify-start">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="flex items-center gap-2.5 rounded-2xl bg-[#faf3f5] px-4 py-2.5"
                  >
                    <span className="text-[#8a1538]">{stat.icon}</span>
                    <div>
                      <dd className="text-lg font-bold leading-none text-gray-900">{stat.value}</dd>
                      <dt className="mt-0.5 text-xs text-gray-500">{stat.label}</dt>
                    </div>
                  </div>
                ))}
              </dl>
              {author.expertise?.length ? (
                <div className="text-center md:text-right">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">
                    Writes about
                  </p>
                  <ul className="flex flex-wrap justify-center gap-1.5 md:justify-end">
                    {author.expertise.map((topic) => (
                      <li
                        key={topic}
                        className="rounded-full bg-[#8a1538]/10 px-3 py-1 text-xs font-medium text-[#6b1030]"
                      >
                        {topic}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        </section>

        {/* posts */}
        <section aria-labelledby="author-posts" className="mx-auto mt-14 max-w-6xl">
          <h2 id="author-posts" className="mb-6 text-2xl font-bold text-gray-900">
            Articles by {author.name.split(" ")[0]}
          </h2>
          {posts.length ? (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((blog, index) => (
                  <BlogCard key={blog._id} blog={blog} priority={index < 3} />
                ))}
              </div>
              <BlogPagination
                page={data.page ?? 1}
                totalPages={data.totalPages ?? 1}
                hrefFor={(n) => `/blogs/author/${author.slug}${n > 1 ? `?page=${n}` : ""}`}
              />
            </>
          ) : (
            <div className="rounded-3xl border border-dashed border-[#eddadf] bg-white px-6 py-14 text-center">
              <p className="font-semibold text-gray-900">No articles yet</p>
              <p className="mt-1 text-sm text-gray-600">
                {author.name} hasn&apos;t published anything yet.
              </p>
              <Link href="/blogs" className="mt-4 inline-block text-sm font-semibold text-[#8a1538]">
                Browse all articles →
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default AuthorPageBlogs;
