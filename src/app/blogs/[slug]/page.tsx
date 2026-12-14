import BlogDetailsOverview from "@/Components/BlogDetails/BlogDetailsOverview";
import ShopLayout from "@/Layouts/ShopLayout";
import { AuthorDetails, getBlogPost } from "@/services/blogServices";
import { authorImage, blogImage, SITE_URL, stripHtml } from "@/utils/blogFormat";
import { getBreadcrumbSchema } from "@/utils/seoSchema";
import { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

interface Props {
  params: Promise<{ slug: string }>;
}

const decode = (slug: string) => {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
};

const personSchema = (person: AuthorDetails) => ({
  "@type": "Person",
  "@id": `${SITE_URL}/blogs/author/${person.slug}#person`,
  name: person.name,
  url: `${SITE_URL}/blogs/author/${person.slug}`,
  ...(person.designation ? { jobTitle: person.designation } : {}),
  ...(person.bio ? { description: person.bio } : {}),
  ...(authorImage(person) ? { image: authorImage(person) } : {}),
  ...(person.expertise?.length ? { knowsAbout: person.expertise } : {}),
  worksFor: { "@id": `${SITE_URL}/#organization` },
  sameAs: [
    person.facebookUrl,
    person.instagramUrl,
    person.linkedInUrl,
    person.twitterUrl,
    person.youtubeUrl,
    person.websiteUrl,
  ].filter(Boolean),
});

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const slug = decode((await params).slug);
  const data = await getBlogPost(slug);
  const blog = data?.result;
  if (!blog) return { title: "Article not found | Bongoboti", robots: { index: false } };

  const title = blog.metaTitle || `${blog.title} | Bongoboti Blog`;
  const description = blog.metaDescription || blog.brief;
  const url = `${SITE_URL}/blogs/${blog.slug}`;
  const image = blogImage(blog.image);
  const authorUrl = blog.authorDetails
    ? `${SITE_URL}/blogs/author/${blog.authorDetails.slug}`
    : undefined;

  return {
    title,
    description,
    keywords: [blog.keywords, ...(blog.tags ?? [])].filter(Boolean).join(", "),
    authors: blog.authorDetails
      ? [{ name: blog.authorDetails.name, url: authorUrl }]
      : [{ name: "Bongoboti" }],
    creator: blog.authorDetails?.name ?? "Bongoboti",
    publisher: "Bongoboti",
    category: blog.category?.name,
    alternates: { canonical: blog.canonicalUrl || url },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      siteName: "Bongoboti",
      locale: "en_BD",
      images: [{ url: image, width: 1200, height: 675, alt: blog.imageAlt || blog.title }],
      publishedTime: blog.publishedAt,
      modifiedTime: blog.contentUpdatedAt,
      authors: authorUrl ? [authorUrl] : undefined,
      section: blog.category?.name,
      tags: blog.tags,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    robots: blog.noIndex
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          googleBot:
            "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
        },
    other: {
      "article:published_time": blog.publishedAt,
      "article:modified_time": blog.contentUpdatedAt,
      ...(blog.category?.name ? { "article:section": blog.category.name } : {}),
    },
  };
};

const BlogDetailsPage = async ({ params }: Props) => {
  const slug = decode((await params).slug);
  const data = await getBlogPost(slug);
  if (!data?.result) notFound();
  // Renamed post: old URL → new one.
  if (data.redirectSlug && data.redirectSlug !== slug) {
    permanentRedirect(`/blogs/${encodeURIComponent(data.redirectSlug)}`);
  }

  const blog = data.result;
  const url = `${SITE_URL}/blogs/${blog.slug}`;
  const image = blogImage(blog.image);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: blog.title.slice(0, 110),
    ...(blog.subtitle ? { alternativeHeadline: blog.subtitle } : {}),
    description: blog.metaDescription || blog.brief,
    image: {
      "@type": "ImageObject",
      url: image,
      ...(blog.imageAlt ? { caption: blog.imageAlt } : {}),
    },
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    datePublished: blog.publishedAt,
    dateModified: blog.contentUpdatedAt || blog.publishedAt,
    inLanguage: /[ঀ-৿]/.test(blog.title) ? "bn" : "en",
    wordCount: blog.wordCount || undefined,
    timeRequired: `PT${blog.readingTime || 1}M`,
    ...(blog.category?.name ? { articleSection: blog.category.name } : {}),
    keywords: [...(blog.tags ?? []), ...(blog.keywords ? [blog.keywords] : [])].join(", ") || undefined,
    author: blog.authorDetails
      ? personSchema(blog.authorDetails)
      : { "@type": "Organization", name: "Bongoboti", url: SITE_URL },
    ...(blog.reviewedBy ? { reviewedBy: personSchema(blog.reviewedBy) } : {}),
    publisher: { "@id": `${SITE_URL}/#organization` },
    isPartOf: { "@id": `${SITE_URL}/blogs#blog` },
    ...(blog.relatedProducts?.length
      ? {
          mentions: blog.relatedProducts.map((product) => ({
            "@type": "Product",
            name: product.name,
            url: `${SITE_URL}/product/${product.slug}`,
            ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
          })),
        }
      : {}),
  };

  const breadcrumbSchema = getBreadcrumbSchema(
    [
      { name: "Home", url: SITE_URL },
      { name: "Blog", url: `${SITE_URL}/blogs` },
      ...(blog.category?.slug
        ? [{ name: blog.category.name, url: `${SITE_URL}/blogs?category=${blog.category.slug}` }]
        : []),
      { name: blog.title, url },
    ],
    `${url}#breadcrumb`,
  );

  const faqSchema = blog.faqs?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: blog.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: stripHtml(faq.answer) },
        })),
      }
    : null;

  return (
    <ShopLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {faqSchema ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      ) : null}
      <BlogDetailsOverview data={blog} relatedBlogs={data.relatedBlogs} />
    </ShopLayout>
  );
};

export default BlogDetailsPage;
