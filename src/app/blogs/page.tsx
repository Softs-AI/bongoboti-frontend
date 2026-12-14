import BlogsOverview, { blogListHref } from "@/Components/Blogs/BlogsOverview";
import ShopLayout from "@/Layouts/ShopLayout";
import {
  getBlogCategories,
  getBlogList,
  getBlogTags,
} from "@/services/blogServices";
import { blogImage, SITE_URL } from "@/utils/blogFormat";
import { getBreadcrumbSchema } from "@/utils/seoSchema";
import { Metadata } from "next";
import { redirect } from "next/navigation";

const PAGE_SIZE = 13; // lead + 3 picks + 9 grid on page 1

interface BlogsPageProps {
  searchParams: Promise<{
    page?: string;
    category?: string;
    tag?: string;
    q?: string;
  }>;
}

const readParams = async (searchParams: BlogsPageProps["searchParams"]) => {
  const params = await searchParams;
  return {
    page: Math.max(1, Number(params.page) || 1),
    category: params.category?.trim() || undefined,
    tag: params.tag?.trim() || undefined,
    q: params.q?.trim().slice(0, 100) || undefined,
  };
};

const DEFAULT_TITLE = "Saree Guides, Styling Tips and Weave Stories in Bangladesh | Bongoboti Blog";
const DEFAULT_DESCRIPTION =
  "Saree buying guides, styling ideas and stories of Dhakai, Tangail and Benarasi weaves from the Bongoboti team.";

export const generateMetadata = async ({
  searchParams,
}: BlogsPageProps): Promise<Metadata> => {
  const { page, category, tag, q } = await readParams(searchParams);
  const categories = category ? await getBlogCategories() : [];
  const activeCategory = categories.find((c) => c.slug === category);

  let title = DEFAULT_TITLE;
  let description = DEFAULT_DESCRIPTION;
  if (activeCategory) {
    title =
      activeCategory.metaTitle ||
      `${activeCategory.name} Articles & Guides | Bongoboti Blog`;
    description =
      activeCategory.metaDescription ||
      activeCategory.brief ||
      `Read ${activeCategory.name.toLowerCase()} tips and guides from the Bongoboti blog.`;
  } else if (tag) {
    title = `${tag} — Articles | Bongoboti Blog`;
    description = `Bongoboti articles about ${tag}.`;
  }
  if (page > 1) title = `${title} — Page ${page}`;

  // Category pages (and their pages) are indexable; search results and tag
  // lists are thin duplicates of other pages, so they stay out of the index.
  const indexable = !q && !tag && (!category || Boolean(activeCategory));
  const canonical = `${SITE_URL}${blogListHref({ page, category: activeCategory?.slug })}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "Bongoboti",
      images: ["https://bongoboti.com/og-image.jpg"],
      type: "website",
      locale: "en_BD",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["https://bongoboti.com/og-image.jpg"],
    },
    robots: {
      index: indexable,
      follow: true,
      googleBot: indexable
        ? "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
        : "noindex, follow",
    },
  };
};

const BlogsPage = async ({ searchParams }: BlogsPageProps) => {
  const { page, category, tag, q } = await readParams(searchParams);
  const [data, categories, tags] = await Promise.all([
    getBlogList({ page, size: PAGE_SIZE, category, tag, q }),
    getBlogCategories(),
    getBlogTags(),
  ]);

  // Past the last page: back to the last real one.
  if (data && data.totalPages > 0 && page > data.totalPages) {
    redirect(blogListHref({ page: data.totalPages, category, tag, q }));
  }

  const url = `${SITE_URL}${blogListHref({ page, category, tag, q })}`;
  const posts = data?.results ?? [];
  const activeCategory = categories.find((c) => c.slug === category);

  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${SITE_URL}/blogs#blog`,
    name: "The Bongoboti Journal",
    description: DEFAULT_DESCRIPTION,
    url: `${SITE_URL}/blogs`,
    inLanguage: "en",
    publisher: { "@id": `${SITE_URL}/#organization` },
    isPartOf: { "@id": `${SITE_URL}/#website` },
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      "@id": `${SITE_URL}/blogs/${post.slug}#article`,
      headline: post.title,
      url: `${SITE_URL}/blogs/${post.slug}`,
      image: blogImage(post.image),
      datePublished: post.publishedAt,
      dateModified: post.contentUpdatedAt,
      ...(post.authorDetails
        ? {
            author: {
              "@type": "Person",
              name: post.authorDetails.name,
              url: `${SITE_URL}/blogs/author/${post.authorDetails.slug}`,
            },
          }
        : {}),
    })),
  };

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: SITE_URL },
    { name: "Blog", url: `${SITE_URL}/blogs` },
    ...(activeCategory
      ? [{ name: activeCategory.name, url }]
      : []),
  ]);

  return (
    <ShopLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <BlogsOverview
        data={data}
        categories={categories}
        tags={tags}
        page={page}
        category={category}
        tag={tag}
        q={q}
      />
    </ShopLayout>
  );
};

export default BlogsPage;
