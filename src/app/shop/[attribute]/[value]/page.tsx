import ProductsPage from "@/Components/ProductsPage/ProductsPage";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import ShopLayout from "@/Layouts/ShopLayout";
import { BASE_URL } from "@/environment/environment";
import { StoreValue, valuePath } from "@/services/attributeServices";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, permanentRedirect } from "next/navigation";

interface Props {
  params: Promise<{ attribute: string; value: string }>;
  searchParams: Promise<{ page?: string }>;
}

interface ValueDetails {
  attribute: { name: string; slug: string };
  value: StoreValue;
}

/** Looks the address up; a renamed attribute or value answers with its new one. */
async function getValue(params: Props["params"]): Promise<ValueDetails> {
  const { attribute, value } = await params;
  const res = await fetch(`${BASE_URL}/attributes/${attribute}/${value}`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) notFound();
  const details: ValueDetails = (await res.json()).result;
  if (details.attribute.slug !== attribute || details.value.slug !== value)
    permanentRedirect(valuePath(details.attribute.slug, details.value.slug));
  return details;
}

export const generateMetadata = async ({
  params,
  searchParams,
}: Props): Promise<Metadata> => {
  const [{ attribute, value }, { page }] = await Promise.all([
    getValue(params),
    searchParams,
  ]);
  const title =
    value.metaTitle || `${value.name} ${attribute.name} | Bongoboti`;
  const description =
    value.metaDescription ||
    value.brief ||
    `Shop ${value.name} ${attribute.name.toLowerCase()} products from Bongoboti.`;
  const path = `https://bongoboti.com${valuePath(attribute.slug, value.slug)}`;

  return {
    title,
    description,
    keywords: value.keywords,
    alternates: {
      canonical: Number(page) > 1 ? `${path}?page=${page}` : path,
    },
    openGraph: {
      title,
      description,
      images: value.imageUrl ? [generateProductImage(value.imageUrl)] : [],
    },
  };
};

const ValuePage = async ({ params, searchParams }: Props) => {
  const [{ attribute, value }, { page }] = await Promise.all([
    getValue(params),
    searchParams,
  ]);
  const accessToken = (await cookies()).get("GMK")?.value;
  const query = new URLSearchParams({ [attribute.slug]: value.slug });
  if (page) query.set("page", page);
  const res = await fetch(`${BASE_URL}/products/get-all?${query}`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error("Failed to fetch products");
  const data = await res.json();

  return (
    <ShopLayout>
      <ProductsPage
        accessToken={accessToken ?? ""}
        data={data}
        pageType="attribute"
        heading={value.name}
        description={value.description}
        banner={value.imageUrl}
        fixed={{
          attribute: attribute.slug,
          value: value.slug,
          label: value.name,
        }}
      />
    </ShopLayout>
  );
};

export default ValuePage;
