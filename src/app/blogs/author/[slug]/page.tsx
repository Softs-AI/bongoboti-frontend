import AuthorPageBlogs from "@/Components/BlogDetails/AuthorPageBlogs";
import ShopLayout from "@/Layouts/ShopLayout";
import { getBlogAuthor } from "@/services/blogServices";
import { authorImage, SITE_URL } from "@/utils/blogFormat";
import { getBreadcrumbSchema } from "@/utils/seoSchema";
import { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export const generateMetadata = async ({
  params,
  searchParams,
}: Props): Promise<Metadata> => {
  const { slug } = await params;
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const data = await getBlogAuthor(slug, page);
  const author = data?.author;
  if (!author) return { title: "Author not found | Bongoboti", robots: { index: false } };

  const role = author.designation ? `, ${author.designation}` : "";
  const title = `${author.name}${role} | Bongoboti Blog${page > 1 ? ` — Page ${page}` : ""}`;
  const description =
    author.bio?.slice(0, 160) ||
    `Saree guides and articles by ${author.name} on Bongoboti blog.`;
  const url = `${SITE_URL}/blogs/author/${author.slug}${page > 1 ? `?page=${page}` : ""}`;
  const image = authorImage(author) || "https://bongoboti.com/og-image.jpg";
  // An author with no published posts has nothing to rank for.
  const indexable = (data.totalCount ?? 0) > 0;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "profile",
      title,
      description,
      url,
      siteName: "Bongoboti",
      images: [image],
    },
    twitter: { card: "summary", title, description, images: [image] },
    robots: { index: indexable, follow: true },
  };
};

const AuthorPage = async ({ params, searchParams }: Props) => {
  const { slug } = await params;
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const data = await getBlogAuthor(slug, page);
  if (!data?.author) notFound();

  // Old /blogs/author/{id} links → /blogs/author/{slug}.
  if (data.author.slug && data.author.slug !== slug) {
    permanentRedirect(`/blogs/author/${data.author.slug}${page > 1 ? `?page=${page}` : ""}`);
  }

  const author = data.author;
  const url = `${SITE_URL}/blogs/author/${author.slug}`;
  const profileSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${url}#profile`,
    url,
    dateCreated: author.createdAt,
    mainEntity: {
      "@type": "Person",
      "@id": `${url}#person`,
      name: author.name,
      url,
      ...(author.designation ? { jobTitle: author.designation } : {}),
      ...(author.bio ? { description: author.bio } : {}),
      ...(authorImage(author) ? { image: authorImage(author) } : {}),
      ...(author.expertise?.length ? { knowsAbout: author.expertise } : {}),
      ...(author.credentials
        ? {
            hasCredential: {
              "@type": "EducationalOccupationalCredential",
              name: author.credentials,
            },
          }
        : {}),
      worksFor: { "@id": `${SITE_URL}/#organization` },
      sameAs: [
        author.facebookUrl,
        author.instagramUrl,
        author.linkedInUrl,
        author.twitterUrl,
        author.youtubeUrl,
        author.websiteUrl,
      ].filter(Boolean),
      interactionStatistic: {
        "@type": "InteractionCounter",
        interactionType: "https://schema.org/WriteAction",
        userInteractionCount: data.totalCount ?? 0,
      },
    },
    hasPart: (data.results ?? []).map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      url: `${SITE_URL}/blogs/${post.slug}`,
      datePublished: post.publishedAt,
    })),
  };
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: SITE_URL },
    { name: "Blog", url: `${SITE_URL}/blogs` },
    { name: author.name, url },
  ]);

  return (
    <ShopLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <AuthorPageBlogs data={data} />
    </ShopLayout>
  );
};

export default AuthorPage;
