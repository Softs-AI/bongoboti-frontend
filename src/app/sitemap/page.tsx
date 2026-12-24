import { valuePath } from "@/services/attributeServices";
import { getAttributesServer } from "@/services/serverQueries";
import ShopLayout from "@/Layouts/ShopLayout";
import { BASE_URL } from "@/environment/environment";
import { ROUTES } from "@/Routes";
import { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import type { ReactNode } from "react";

import { FaHome, FaLayerGroup } from "react-icons/fa";
import { MdOutlineBrandingWatermark } from "react-icons/md";
import { IoHelpCircleOutline } from "react-icons/io5";

import TitleViewer from "@/Components/ReusableComponents/TitleViewer/TitleViewer";

export const metadata: Metadata = {
  title: "Sitemap | Bongoboti",
  description:
    "Explore our sitemap with direct links to products, brands, categories, and customer support pages.",
  robots: {
    index: true,
    follow: true,
  },
};

type SingleCategory = {
  _id: string;
  id?: string;
  slug: string;
  name: string;
};

type SingleBrand = {
  _id: string;
  id?: string;
  slug: string;
  name: string;
};

const SitemapPage = async () => {
  const tenantId = (await cookies()).get("tenantId")?.value;

  const attributes = await getAttributesServer();
  const [categories, brands] = await Promise.all([
    fetchCategories({ tenantId }),
    fetchBrands(),
  ]);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: "Sitemap", item: "/sitemap" },
    ],
  };

  return (
    <ShopLayout>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4">
          <TitleViewer
            titleOne="Site"
            titleTwo="Sitemap"
            seeAllButton={false}
          />
          <div className="rounded-2xl bg-gradient-to-b from-[#fcf3f5] via-white to-[#f5d6de] p-5 ring-1 ring-[#edb8c5] sm:p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8a153814] text-[#8a1538]">
                <FaLayerGroup className="text-lg" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900 sm:text-xl">
                  Find the right page fast
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  Direct links for users and search engines.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <Card
            icon={<FaHome className="text-lg" />}
            title="Products"
            description="Jump to a collection or the main products listing."
          >
            <SitemapLinks
              links={[
                { label: "All Products", href: ROUTES.PRODUCTS.HOME },
                ...attributes.flatMap((attribute) =>
                  attribute.values
                    .filter((value) => value.count > 0)
                    .map((value) => ({
                      label: value.name,
                      href: valuePath(attribute.slug, value.slug),
                    })),
                ),
              ]}
            />
          </Card>

          <Card
            icon={<MdOutlineBrandingWatermark className="text-lg" />}
            title="Categories"
            description="Browse by category page."
          >
            <SitemapLinks
              links={[
                { label: "All Categories", href: "/categories" },
                ...categories.slice(0, 20).map((c: SingleCategory) => ({
                  label: c.name,
                  href: ROUTES.PRODUCTS.CATEGORY(c.slug),
                })),
              ]}
            />
            {categories.length > 20 ? (
              <p className="mt-3 text-xs text-gray-500">
                Showing top 20 categories. For the full list, use the XML sitemap.
              </p>
            ) : null}
          </Card>

          <Card
            icon={<MdOutlineBrandingWatermark className="text-lg" />}
            title="Brands"
            description="Explore your favorite brands."
          >
            <SitemapLinks
              links={[
                { label: "All Brands", href: ROUTES.BRANDS.HOME },
                ...brands.slice(0, 18).map((b: SingleBrand) => ({
                  label: b.name,
                  href: ROUTES.BRANDS.VIEW(b.slug),
                })),
              ]}
            />
            {brands.length > 18 ? (
              <p className="mt-3 text-xs text-gray-500">
                Showing top brands. For the full list, use the XML sitemap.
              </p>
            ) : null}
          </Card>

          <Card
            icon={<IoHelpCircleOutline className="text-lg" />}
            title="Support & Info"
            description="Customer services, policies, and helpful pages."
          >
            <SitemapLinks
              links={[
                { label: "About Us", href: ROUTES.ABOUT_US },
                { label: "Contact Us", href: ROUTES.CONTACT_US },
                { label: "FAQ", href: ROUTES.FAQ },
                { label: "Reviews", href: ROUTES.REVIEWS },
                {
                  label: "Shipping & Delivery",
                  href: ROUTES.SHIPPING_AND_DELIVERY,
                },
                {
                  label: "Return & Refund",
                  href: ROUTES.RETURN_AND_REFUND,
                },
                {
                  label: "Terms & Conditions",
                  href: ROUTES.TERMS_AND_CONDITIONS,
                },
                {
                  label: "Privacy Policy",
                  href: ROUTES.PRIVACY_POLICY,
                },
                { label: "Blogs", href: ROUTES.BLOGS.HOME },
                { label: "Videos", href: ROUTES.VIDEOS },
              ]}
            />
          </Card>
        </div>

        <div className="mt-10 rounded-2xl bg-white p-5 ring-1 ring-gray-100 sm:p-7">
          <h3 className="text-base font-semibold text-gray-900">
            Quick tip
          </h3>
          <p className="mt-2 text-sm text-gray-600">
            For search engines, your XML sitemap is available at{" "}
            <Link href="/sitemap.xml" className="font-semibold text-[#8a1538]">
              /sitemap.xml
            </Link>
            .
          </p>
        </div>
      </div>
    </ShopLayout>
  );
};

export default SitemapPage;

const SitemapLinks = ({ links }: { links: Array<{ label: string; href: string }> }) => {
  return (
    <ul className="mt-3 space-y-2">
      {links.map((l) => (
        <li key={l.href}>
          <Link
            href={l.href}
            className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm font-medium text-gray-700 transition hover:bg-[#8a153814] hover:text-[#8a1538]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#8a1538]" />
            {l.label}
          </Link>
        </li>
      ))}
    </ul>
  );
};

const Card = ({
  icon,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
}) => {
  return (
    <section className="rounded-2xl bg-white p-5 ring-1 ring-gray-100 sm:p-7">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8a153814] text-[#8a1538]">
          {icon}
        </div>
        <div>
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          <p className="mt-1 text-sm text-gray-600">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
};

async function fetchCategories({ tenantId }: { tenantId?: string }) {
  const url = tenantId
    ? `${BASE_URL}/categories/get-all?tenantId=${tenantId}`
    : `${BASE_URL}/categories/get-all?categoryType=product`;

  const res = await fetch(url, {
    method: "GET",
    next: { revalidate: 3600 },
  });

  if (!res.ok) return [];

  const data = await res.json();
  return data?.results ?? [];
}

async function fetchBrands() {
  const res = await fetch(`${BASE_URL}/brands/get-all`, {
    method: "GET",
    next: { revalidate: 3600 },
  });

  if (!res.ok) return [];
  const data = await res.json();
  return data?.results ?? [];
}
