import { BASE_URL } from "@/environment/environment";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import ShopLayout from "@/Layouts/ShopLayout";
import { Metadata } from "next";
import { SingleCategory } from "@/services/bannerBrandCategoryServices";
import { withTimeout } from "@/services/serverFetch";
import { getCollectionPageSchema } from "@/utils/seoSchema";
import CategoriesList from "./CategoriesList";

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
  const data = await getData();
  const categories = data?.results || [];

  const schema = getCollectionPageSchema({
    title: "Saree Categories in Bangladesh | Bongoboti",
    description:
      "Browse all saree categories on Bongoboti. Find Dhakai Jamdani, Tangail, Benarasi, silk, cotton and katan sarees at the best price in Bangladesh.",
    url: "https://bongoboti.com/categories",
    items: categories
      .filter((c) => c?.slug && c?.name?.toLowerCase() !== "all")
      .map((c) => ({
        name: c.name,
        url: `https://bongoboti.com/category/${c.slug}`,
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

/**
 * The category list, or nothing.
 *
 * This used to call `NotFound()` — the not-found *component*, invoked as a
 * plain function, which renders nothing and returns undefined — and then throw,
 * so any hiccup on this endpoint took the whole page down. The list is the
 * page's only content and it degrades to an empty state perfectly well, which
 * is better than a 500 for a browsing visitor.
 */
async function getData(): Promise<{ results?: SingleCategory[] } | null> {
  try {
    const res = await fetch(
      `${BASE_URL}/categories/get-all`,
      withTimeout({ method: "GET", next: { revalidate: 300 } }),
    );

    if (!res.ok) return null;

    return await res.json();
  } catch {
    return null;
  }
}
