import { BASE_URL } from "@/environment/environment";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import ShopLayout from "@/Layouts/ShopLayout";
import { Metadata } from "next";
import { SingleCategory } from "@/services/bannerBrandCategoryServices";
import { withTimeout } from "@/services/serverFetch";
import { getCollectionPageSchema } from "@/utils/seoSchema";
import { ROUTES } from "@/Routes";
import CategoriesList, { CategoryTile } from "./CategoriesList";

/** Main categories that hold everything, so not a choice of their own. */
const EVERYTHING = ["all", "saree", "sarees"];

/** Shown in this order, so neighbouring photos differ in colour. Categories
 * the admin adds later follow at the end. */
const ORDER = [
  "bridal-saree",
  "katan-saree",
  "half-silk-saree",
  "handloom-saree",
  "jamdani-saree",
  "tangail-saree",
  "banarasi-saree",
  "printed-saree",
  "cotton-saree",
  "silk-saree",
  "khadi-saree",
  "kanjivaram-saree",
  "party-wear-saree",
  "tissue-saree",
  "block-print-saree",
  "linen-saree",
];

/** The shop logo, set in the admin where a category has no photo yet. */
const LOGO_IMAGE = "products/1797245279086";

const rank = (slug: string) => {
  const index = ORDER.indexOf(slug);
  return index < 0 ? ORDER.length : index;
};

export const metadata: Metadata = {
  title: "Saree Categories in Bangladesh | Bongoboti",
  description:
    "Browse all saree categories on Bongoboti. Find Dhakai Jamdani, Tangail, Benarasi, silk, cotton and katan sarees at the best price in Bangladesh.",
  alternates: {
    canonical: "https://bongoboti.com/categories",
  },
  openGraph: {
    title: "Saree Categories in Bangladesh | Bongoboti",
    description:
      "Browse all saree categories on Bongoboti. Find Dhakai Jamdani, Tangail, Benarasi, silk, cotton and katan sarees at the best price in Bangladesh.",
    url: "https://bongoboti.com/categories",
    images: ["https://bongoboti.com/images/og-image.jpg"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Saree Categories in Bangladesh | Bongoboti",
    description:
      "Browse all saree categories on Bongoboti. Find Dhakai Jamdani, Tangail, Benarasi, silk, cotton and katan sarees at the best price in Bangladesh.",
    images: ["https://bongoboti.com/images/og-image.jpg"],
  },
};

const CategoriesPage = async () => {
  const [data, home] = await Promise.all([
    getJson<{ results?: SingleCategory[] }>("/categories/get-all"),
    getJson<{ results?: { productTypes?: SingleCategory[] } }>(
      "/homepage/get-all-home",
    ),
  ]);
  const categories: CategoryTile[] = await Promise.all(
    [
      ...(home?.results?.productTypes ?? []).map((c) => ({
        ...c,
        href: ROUTES.PRODUCTS.MAIN_CATEGORY(c.slug),
      })),
      ...(data?.results ?? []).map((c) => ({
        ...c,
        href: ROUTES.PRODUCTS.CATEGORY(c.slug),
      })),
    ]
      .filter(
        (c) =>
          c.slug &&
          c.name?.trim() &&
          !EVERYTHING.includes(c.name.trim().toLowerCase()),
      )
      .sort((a, b) => rank(a.slug) - rank(b.slug))
      .map(async ({ _id, name, slug, imageUrl, href }) => ({
        _id,
        name,
        href,
        imageUrl:
          imageUrl && imageUrl !== LOGO_IMAGE
            ? imageUrl
            : await getProductPhoto(slug),
      })),
  );

  const schema = getCollectionPageSchema({
    title: "Saree Categories in Bangladesh | Bongoboti",
    description:
      "Browse all saree categories on Bongoboti. Find Dhakai Jamdani, Tangail, Benarasi, silk, cotton and katan sarees at the best price in Bangladesh.",
    url: "https://bongoboti.com/categories",
    items: categories.map((c) => ({
      name: c.name,
      url: `https://bongoboti.com${c.href}`,
      image: c.imageUrl ? generateProductImage(c.imageUrl) : undefined,
    })),
  });

  return (
    <ShopLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <CategoriesList categories={categories} />
    </ShopLayout>
  );
};

export default CategoriesPage;

/** A saree of that category, for one that has no photo of its own. */
async function getProductPhoto(slug: string): Promise<string> {
  const data = await getJson<{ results?: { mainImageUrl?: string }[] }>(
    `/products/get-all?productCategory=${encodeURIComponent(slug)}&size=1&page=1`,
  );
  return data?.results?.[0]?.mainImageUrl ?? "";
}

/**
 * The API's answer, or nothing.
 *
 * This used to call `NotFound()` — the not-found *component*, invoked as a
 * plain function, which renders nothing and returns undefined — and then throw,
 * so any hiccup on this endpoint took the whole page down. The list is the
 * page's only content and it degrades to an empty state perfectly well, which
 * is better than a 500 for a browsing visitor.
 */
async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(
      `${BASE_URL}${path}`,
      withTimeout({ method: "GET", next: { revalidate: 300 } }),
    );

    if (!res.ok) return null;

    return await res.json();
  } catch {
    return null;
  }
}
