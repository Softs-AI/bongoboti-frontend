import Breadcrumbs from "@/Components/ReusableComponents/Breadcrumbs/Breadcrumbs";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ROUTES } from "@/Routes";
import ShopLayout from "@/Layouts/ShopLayout";
import { getBrandsServer } from "@/services/serverQueries";
import { getCollectionPageSchema } from "@/utils/seoSchema";
import { Metadata } from "next";
import BrandList from "./BrandList";

export const metadata: Metadata = {
  title: "Brands in Bangladesh | Bongoboti",
  description:
    "Browse every brand at Bongoboti, with prices and delivery across Bangladesh.",
  alternates: {
    canonical: "https://bongoboti.com/brands",
  },
  openGraph: {
    title: "Brands in Bangladesh | Bongoboti",
    description:
      "Browse every brand at Bongoboti, with prices and delivery across Bangladesh.",
    url: "https://bongoboti.com/brands",
    images: ["https://bongoboti.com/images/og-image.jpg"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Brands in Bangladesh | Bongoboti",
    description:
      "Browse every brand at Bongoboti, with prices and delivery across Bangladesh.",
    images: ["https://bongoboti.com/images/og-image.jpg"],
  },
};

const Brands = async () => {
  // The list itself still renders from context on the client; this only reads it
  // server-side so the page can describe what it lists. `getBrandsServer` is
  // React-cached and the root layout has already awaited it, so it is a cache
  // hit rather than a second request.
  const brands = await getBrandsServer();

  const schema = getCollectionPageSchema({
    title: "Brands in Bangladesh | Bongoboti",
    description:
      "Browse every brand at Bongoboti, with prices and delivery across Bangladesh.",
    url: "https://bongoboti.com/brands",
    itemType: "Brand",
    items: brands
      .filter((b) => b?.slug && b?.name?.toLowerCase() !== "none")
      .map((b) => ({
        name: b.name,
        url: `https://bongoboti.com/brand/${b.slug}`,
        image: b.imageUrl ? generateProductImage(b.imageUrl) : undefined,
      })),
  });

  return (
    <ShopLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      {/* As on the listing pages, only where there is room for it. */}
      <Breadcrumbs
        className="mb-2 mt-2 max-md:hidden md:pt-2"
        items={[{ label: "Home", href: ROUTES.HOME }, { label: "Brands" }]}
      />
      <h1 className="mt-4 text-xl font-semibold text-gray-900 md:text-2xl">
        Brands in Bangladesh
      </h1>
      <BrandList />
    </ShopLayout>
  );
};

export default Brands;
