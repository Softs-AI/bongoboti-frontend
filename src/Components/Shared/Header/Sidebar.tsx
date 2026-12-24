"use client";
import { attributesFor, valuePath } from "@/services/attributeServices";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import {
  SingleBrand,
  SingleCategory,
} from "@/services/bannerBrandCategoryServices";
import { Dialog, Transition } from "@headlessui/react";
import Link from "next/link";
import Image from "next/image";
import { Fragment, useContext, useMemo, useState } from "react";
import { MdClose } from "react-icons/md";
import { useRouter } from "next/navigation";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";

type Props = {
  openFilterSlider: boolean;
  setOpenFilterSlider: (v: boolean) => void;
};

const Sidebar = ({ openFilterSlider, setOpenFilterSlider }: Props) => {
  return (
    <Transition.Root show={openFilterSlider} as={Fragment}>
      <Dialog
        as="div"
        className="relative"
        onClose={setOpenFilterSlider}
        style={{ zIndex: 999 }}
      >
        <Transition.Child
          as={Fragment}
          enter="ease-in-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in-out duration-300"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-600 bg-opacity-40 transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 flex max-w-[360px]">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-300"
                enterFrom="-translate-x-96"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-300"
                leaveFrom="translate-x-0"
                leaveTo="-translate-x-96"
              >
                <Dialog.Panel className="pointer-events-auto relative w-screen max-w-md">
                  <div className="flex h-full flex-col overflow-y-auto bg-white py-4 shadow-xl">
                    <div className="px-4">
                      <div className="mb-4 flex items-center justify-between">
                        <Dialog.Title className="text-lg font-semibold text-gray-900">
                          Menu
                        </Dialog.Title>
                        <button
                          onClick={() => setOpenFilterSlider(false)}
                          className="rounded p-1 text-gray-600 hover:bg-gray-100"
                          aria-label="close"
                        >
                          <MdClose size={22} />
                        </button>
                      </div>

                      <QuickLinks
                        handleClose={() => setOpenFilterSlider(false)}
                      />

                      <SidebarComponent
                        handleClose={() => setOpenFilterSlider(false)}
                      />
                    </div>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

export default Sidebar;

const QUICK_LINKS = [
  { label: "Shop all", href: ROUTES.PRODUCTS.HOME },
  { label: "All categories", href: ROUTES.CATEGORIES },
  { label: "Offers", href: "/offers", accent: true },
  { label: "Combo deals", href: "/combo" },
  { label: "Refer & Earn", href: ROUTES.REFER_AND_EARN },
  { label: "Compare", href: ROUTES.COMPARE() },
  { label: "Track order", href: "/track" },
  { label: "Reviews", href: ROUTES.REVIEWS },
  { label: "Videos", href: ROUTES.VIDEOS },
  { label: "Journal", href: ROUTES.BLOGS.HOME },
];

/** The header's navigation, for screens too narrow to show it in the bar. */
const QuickLinks = ({ handleClose }: { handleClose: () => void }) => {
  const { attributes }: ContextDataType = useContext(LocalDataContext);
  // The header menu's values, for screens without the menu.
  const attributeLinks = attributesFor(attributes, "showInMenu").flatMap(
    (attribute) =>
      attribute.values.slice(0, 4).map((value) => ({
        label: value.name,
        href: valuePath(attribute.slug, value.slug),
        accent: false,
      })),
  );
  return (
  <nav aria-label="Quick links" className="mb-5 border-b border-gray-100 pb-5">
    <div className="grid grid-cols-2 gap-2">
      {[...QUICK_LINKS, ...attributeLinks].map((link) => (
        <Link
          key={link.href}
          href={link.href}
          onClick={handleClose}
          className={`rounded-lg px-3 py-2.5 text-[13px] font-medium transition ${
            link.accent
              ? "bg-primary text-white hover:bg-[#6b1030]"
              : "bg-[#faf3f5] text-gray-800 hover:bg-[#f3e2e6] hover:text-primary"
          }`}
        >
          {link.label}
        </Link>
      ))}
    </div>
  </nav>
  );
};

const highlightText = (text: string, query: string) => {
  if (!query.trim()) return text;

  const parts = text.split(new RegExp(`(${query})`, "gi"));
  return parts.map((part, idx) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <span key={idx} className="bg-yellow-200 font-semibold">
        {part}
      </span>
    ) : (
      part
    ),
  );
};

const SidebarComponent = ({ handleClose }: { handleClose: () => void }) => {
  const { categories, brands }: ContextDataType = useContext(LocalDataContext);
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [selectedBrands, setSelectedBrands] = useState<Record<string, boolean>>(
    {},
  );
  const [expandedCat, setExpandedCat] = useState<string | null>(null);

  // filter brands by search input
  const filteredBrands = useMemo(() => {
    if (!brands) return [];
    return brands.filter((b: any) =>
      b.name?.toLowerCase().includes(query.trim().toLowerCase()),
    );
  }, [brands, query]);

  const toggleBrand = (slug: string) =>
    setSelectedBrands((s) => ({ ...s, [slug]: !s[slug] }));

  const clearFilters = () => {
    setSelectedBrands({});
    setQuery("");
  };

  const applyFilters = (categorySlug?: string) => {
    const params = new URLSearchParams();
    if (categorySlug) params.set("category", categorySlug);
    const selected = Object.keys(selectedBrands).filter(
      (k) => selectedBrands[k],
    );
    if (selected.length) params.set("brands", selected.join(","));
    const url = `/products?${params.toString()}`;
    handleClose();
    router.push(url);
  };

  return (
    <div className="space-y-4">
      {/* Categories grid */}
      <section>
        <h3 className="mb-2 text-sm font-medium text-gray-700">Categories</h3>
        <div className="grid max-h-[220px] grid-cols-2 gap-3 overflow-y-auto">
          {(categories || []).map((cat: SingleCategory) => (
            <div
              key={cat.slug}
              className="group flex cursor-pointer items-center gap-3 rounded-lg border p-2 transition hover:shadow-md"
            >
              <Link
                href={ROUTES.PRODUCTS.CATEGORY(cat.slug)}
                className="flex w-full items-center gap-3"
                onClick={() => {
                  handleClose();
                }}
              >
                <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-md bg-gray-50">
                  {cat.imageUrl ? (
                    <Image
                      src={generateProductImage(cat.imageUrl)}
                      alt={cat.name}
                      width={48}
                      height={48}
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                      No Image
                    </div>
                  )}
                </div>
                <div className="flex flex-col overflow-hidden">
                  <span className="truncate text-sm font-medium text-gray-800">
                    {cat.name}
                  </span>
                  {/* {cat?.banner !== undefined && (
                    <span className="text-xs text-gray-500">
                      {cat.count} items
                    </span>
                  )} */}
                </div>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Brands filter */}
      <section className="mt-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-gray-700">
            Filter by Brands
          </h3>
        </div>

        <div className="mt-2 flex items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search brands..."
            className="w-full rounded border border-gray-200 bg-gray-50 px-3 py-2 text-base focus:outline-none"
          />
        </div>

        <div className="grid max-h-[220px] grid-cols-2 gap-3 overflow-y-auto">
          {(filteredBrands || []).map((brand: SingleBrand) => (
            <div
              key={brand.slug}
              className="group flex cursor-pointer items-center gap-3 rounded-lg border p-2 transition hover:shadow-md"
            >
              <Link
                href={ROUTES.BRANDS.VIEW(brand.slug)}
                className="flex w-full items-center gap-3"
                onClick={() => {
                  handleClose();
                }}
              >
                <div className="relative flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-md bg-gray-50">
                  {brand.imageUrl ? (
                    <Image
                      src={generateProductImage(brand.imageUrl)}
                      alt={brand.name}
                      width={48}
                      height={48}
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                      No Image
                    </div>
                  )}
                </div>
                <div className="flex flex-col overflow-hidden">
                  <span className="truncate text-sm font-medium text-gray-800">
                    {highlightText(brand.name, query)}
                  </span>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Actions */}
      <div className="flex items-center gap-3 pt-2">
        <button
          onClick={() => applyFilters()}
          className="flex-1 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-95"
        >
          Apply Filters
        </button>
        <button
          onClick={() => {
            clearFilters();
            handleClose();
          }}
          className="rounded-md border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Close
        </button>
      </div>

      {/* quick category actions */}
      <div className="mt-2 border-t pt-3">
        <h4 className="mb-2 text-xs font-medium text-gray-500">
          Quick Actions
        </h4>
        <div className="flex flex-wrap gap-2">
          {(categories || []).slice(0, 6).map((c: SingleCategory) => (
            <button
              key={c.slug}
              onClick={() => applyFilters(c.slug)}
              className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700 hover:bg-gray-200"
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
