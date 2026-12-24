import { StoreAttribute, valuePath } from "@/services/attributeServices";
import { BASE_URL } from "@/environment/environment";
import { withTimeout } from "@/services/serverFetch";
import { MetadataRoute } from "next";

// Regenerate the sitemap at most once per day instead of on every request
export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://bongoboti.com";

  // This route is the one page still rendered during `next build`, so a stuck
  // request here stalls the deploy. `allSettled` already tolerates a rejection
  // — what it cannot do is settle a fetch that never returns, hence the
  // deadline. 15s is roomy against the ~2s the 2000-product page takes.
  const cacheOpts = withTimeout({ next: { revalidate: 86400 } }, 15000);
  const [
    productRes,
    categoriesRes,
    brandsRes,
    blogsRes,
    attributesRes,
    productTypesRes,
    offersRes,
    countsRes,
  ] = await Promise.allSettled([
    // Above the catalogue size (2,548 in Dec 2026): size=2000 silently left
    // the newest ~550 products out of the sitemap.
    fetch(`${BASE_URL}/products/get-all?size=10000`, cacheOpts),
    fetch(`${BASE_URL}/categories/get-all?categoryType=product`, cacheOpts),
    fetch(`${BASE_URL}/brands/get-all`, cacheOpts),
    fetch(`${BASE_URL}/blogs/get-all?size=2000`, cacheOpts),
    // Attribute value, product-type and offer hubs were absent from the sitemap
    // entirely, despite being indexable and carrying ItemList schema.
    fetch(`${BASE_URL}/attributes`, cacheOpts),
    fetch(`${BASE_URL}/product-types/get-all`, cacheOpts),
    fetch(`${BASE_URL}/offers/get-all`, cacheOpts),
    // Products per brand / category / product type, to leave empty pages out.
    fetch(`${BASE_URL}/brands/product-counts`, cacheOpts),
  ]);

  const products =
    productRes.status === "fulfilled" && productRes.value.ok
      ? await productRes.value.json()
      : { results: [] };
  const categories =
    categoriesRes.status === "fulfilled" && categoriesRes.value.ok
      ? await categoriesRes.value.json()
      : { results: [] };
  const brands =
    brandsRes.status === "fulfilled" && brandsRes.value.ok
      ? await brandsRes.value.json()
      : { results: [] };
  const blogs =
    blogsRes.status === "fulfilled" && blogsRes.value.ok
      ? await blogsRes.value.json()
      : { results: [] };

  const attributes =
    attributesRes.status === "fulfilled" && attributesRes.value.ok
      ? await attributesRes.value.json()
      : { results: [] };
  const productTypes =
    productTypesRes.status === "fulfilled" && productTypesRes.value.ok
      ? await productTypesRes.value.json()
      : { results: [] };
  const offers =
    offersRes.status === "fulfilled" && offersRes.value.ok
      ? await offersRes.value.json()
      : { results: [] };

  // Empty brand / category / hub pages are noindex, so listing them in the
  // sitemap only sends Google mixed signals. If the counts are unavailable,
  // keep everything rather than dropping real pages.
  const counts =
    countsRes.status === "fulfilled" && countsRes.value.ok
      ? (await countsRes.value.json())?.result
      : null;
  const hasProducts = (group: "brands" | "categories" | "productTypes", slug: string) =>
    !counts || Number(counts?.[group]?.[slug] ?? 0) > 0;

  // Author profile URL → their latest post date.
  const authorLastPost = new Map<string, Date>();
  (blogs?.results ?? []).forEach((b: any) => {
    const key = b?.authorDetails?.slug || b?.authorDetails?._id;
    if (!key) return;
    const date = new Date(b.contentUpdatedAt || b.publishedAt || b.updatedAt || Date.now());
    const prev = authorLastPost.get(key);
    if (!prev || date > prev) authorLastPost.set(key, date);
  });

  const policyDate = new Date("2026-04-01");
  const launchDate = new Date("2025-01-01");

  return [
    // ── Core pages (highest priority) ────────────────────────────────────
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/products`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/offers`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/combo`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/refer-and-earn`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/categories`,
      lastModified: launchDate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/brands`,
      lastModified: launchDate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blogs`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },

    // ── Authority / trust pages ───────────────────────────────────────────
    {
      url: `${baseUrl}/about-us`,
      lastModified: launchDate,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: launchDate,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/contact-us`,
      lastModified: launchDate,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/reviews`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/videos`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.5,
    },

    // ── Policy pages ──────────────────────────────────────────────────────
    {
      url: `${baseUrl}/return-and-refund`,
      lastModified: policyDate,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/shipping-and-delivery`,
      lastModified: policyDate,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/terms-and-conditions`,
      lastModified: policyDate,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: policyDate,
      changeFrequency: "yearly",
      priority: 0.3,
    },

    // ── Blog posts ────────────────────────────────────────────────────────
    // (The API only lists published posts; noindex ones are left out.)
    ...(blogs?.results ?? [])
      .filter((post: any) => post?.slug && !post.noIndex)
      .map((post: any) => ({
        url: `${baseUrl}/blogs/${encodeURIComponent(post.slug)}`,
        lastModified: new Date(
          post.contentUpdatedAt || post.publishedAt || post.updatedAt || launchDate,
        ),
        changeFrequency: "monthly" as const,
        priority: post.isFeatured ? 0.8 : 0.7,
        ...(post.image ? { images: [`${process.env.NEXT_PUBLIC_AWS_IMAGE_URL}/${post.image}`] } : {}),
      })),

    // ── Blog author pages ─────────────────────────────────────────────────
    ...Array.from(authorLastPost.entries()).map(([slug, lastModified]) => ({
      url: `${baseUrl}/blogs/author/${slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),

    // ── Category pages ────────────────────────────────────────────────────
    ...categories?.results
      .filter((cat: any) => hasProducts("categories", cat.slug))
      .map((cat: any) => ({
      url: `${baseUrl}/category/${cat.slug}`,
      lastModified: cat.updatedAt ? new Date(cat.updatedAt) : launchDate,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),

    // ── Brand pages ───────────────────────────────────────────────────────
    ...brands?.results
      .filter((brand: any) => hasProducts("brands", brand.slug))
      .map((brand: any) => ({
      url: `${baseUrl}/brand/${brand.slug}`,
      lastModified: brand.updatedAt ? new Date(brand.updatedAt) : launchDate,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),

    // ── Attribute value pages (/shop/<attribute>/<value>) ────────────────
    ...(attributes?.results ?? []).flatMap((attribute: StoreAttribute) =>
      attribute.values
        .filter((value) => value.count > 0)
        .map((value) => ({
          url: `${baseUrl}${valuePath(attribute.slug, value.slug)}`,
          lastModified: launchDate,
          changeFrequency: "weekly" as const,
          priority: 0.7,
        })),
    ),

    // ── Product-type hubs (/main-category/hair-care etc.) ─────────────────
    ...(productTypes?.results ?? [])
      .filter((t: any) => t?.slug && hasProducts("productTypes", t.slug))
      .map((t: any) => ({
        url: `${baseUrl}/main-category/${t.slug}`,
        lastModified: t.updatedAt ? new Date(t.updatedAt) : launchDate,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),

    // ── Offer hubs (/offers/best-seller etc.) ─────────────────────────────
    ...(offers?.results ?? [])
      .filter((o: any) => o?.slug)
      .map((o: any) => ({
        url: `${baseUrl}/offers/${o.slug}`,
        lastModified: o.updatedAt ? new Date(o.updatedAt) : launchDate,
        changeFrequency: "daily" as const,
        priority: 0.7,
      })),

    // ── Product pages (highest crawl value) ───────────────────────────────
    ...products?.results.map((product: any) => ({
      url: `${baseUrl}/product/${product.slug}`,
      lastModified: product.updatedAt
        ? new Date(product.updatedAt)
        : launchDate,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ];
}
