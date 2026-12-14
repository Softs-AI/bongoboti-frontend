"use client";

import OfferPrice from "@/Components/ReusableComponents/OfferPrice/OfferPrice";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { useActiveOffers } from "@/hooks/useActiveOffers";
import { ROUTES } from "@/Routes";
import { getSingleProductDetailsApi } from "@/services/productsServices";
import type {
  SingleProductDetailsType,
  SingleProductOfList,
} from "@/Types/productTypes";
import { getFlatOfferUnitDiscount } from "@/utils/offerPricing";
import { useQueries } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  FiAward,
  FiPlus,
  FiShoppingCart,
  FiStar,
  FiTrash2,
  FiX,
  FiZap,
} from "react-icons/fi";
import CompareProductSearch from "./CompareProductSearch";
import {
  COMPARE_LIMIT,
  readCompareList,
  writeCompareList,
} from "./compareList";

const Modal = dynamic(
  () => import("@/Components/ReusableComponents/Modal/Modal"),
  { ssr: false },
);
const AddToCartModal = dynamic(
  () => import("@/Components/ReusableComponents/AddToCartModal/AddToCartModal"),
  {
    ssr: false,
    loading: () => <div className="min-h-[180px] w-full rounded-lg bg-white" />,
  },
);

/** Order origin recorded when a purchase starts from this page. */
const COMPARE_ORIGIN = "compare page";

const stripHtml = (html?: string) =>
  (html ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

/** Slugs from `?products=a,b`, cleaned and capped. */
const parseSlugs = (value: string | null) =>
  [
    ...new Set(
      (value ?? "")
        .split(",")
        .map((slug) => slug.trim())
        .filter(Boolean),
    ),
  ].slice(0, COMPARE_LIMIT);

type Product = SingleProductDetailsType;

/** The API sends some of these as a list and some as a string, whatever the
 * type says, so both are read the same way. */
const toList = (value: unknown): string[] =>
  (Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : [])
    .map((item) => String(item ?? "").trim())
    .filter(Boolean);

/** A comparison row: how to show it, and a plain value to tell rows that
 * differ from rows where every product is the same. */
type Row = {
  key: string;
  label: string;
  value: (product: Product) => string;
  render: (product: Product) => React.ReactNode;
  /** Long text rows are clamped until expanded. */
  long?: boolean;
};

const CompareOverview = ({ accessToken }: { accessToken: string }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const offers = useActiveOffers();

  /**
   * The URL is the source of truth, so a comparison can be shared or
   * bookmarked. Arriving without one picks up the list saved by "Add to
   * compare" on product pages.
   */
  const urlSlugs = useMemo(
    () => parseSlugs(searchParams.get("products")),
    [searchParams],
  );
  const restoredRef = useRef(false);

  useEffect(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;
    if (urlSlugs.length) {
      writeCompareList(urlSlugs);
      return;
    }
    const saved = readCompareList();
    if (saved.length) setSlugs(saved);
    // Runs once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setSlugs = (next: string[]) => {
    const list = writeCompareList(next);
    const query = list.length ? `?products=${list.join(",")}` : "";
    router.replace(`${pathname}${query}`, { scroll: false });
  };
  const slugs = urlSlugs;

  const addProduct = (slug: string) => setSlugs([...slugs, slug]);
  const removeProduct = (slug: string) =>
    setSlugs(slugs.filter((item) => item !== slug));

  const results = useQueries({
    queries: slugs.map((slug) => {
      const { api, getKey } = getSingleProductDetailsApi(slug);
      return {
        queryKey: getKey(),
        queryFn: api,
        staleTime: 2 * 60 * 1000,
      };
    }),
  });

  const isLoading = results.some((result) => result.isLoading);
  const products = results
    .map((result) => result.data?.result)
    .filter((product): product is Product => Boolean(product?._id));
  const missing = slugs.filter(
    (_, index) =>
      results[index] && !results[index].isLoading && !results[index].data?.result?._id,
  );

  const [onlyDifferences, setOnlyDifferences] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [cartProduct, setCartProduct] = useState<SingleProductOfList | null>(
    null,
  );
  const [cartMode, setCartMode] = useState<"cart" | "buyNow">("cart");
  const [showCartModal, setShowCartModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  const finalPrice = (product: Product) =>
    (Number(product.discountPrice) || 0) -
    getFlatOfferUnitDiscount(product.discountPrice, offers.flatDiscount);

  // Badges only mean something when there is more than one product.
  const bestPriceId =
    products.length > 1
      ? products.reduce((best, product) =>
          finalPrice(product) < finalPrice(best) ? product : best,
        )._id
      : null;
  const topRatedId =
    products.length > 1
      ? (() => {
          const rated = products.filter((product) => product.rating > 0);
          if (!rated.length) return null;
          return rated.reduce((best, product) =>
            product.rating > best.rating ||
            (product.rating === best.rating &&
              (product.reviewCount ?? 0) > (best.reviewCount ?? 0))
              ? product
              : best,
          )._id;
        })()
      : null;

  /** Occasions every compared product suits, highlighted in that row. */
  const sharedOccasions = useMemo(() => {
    if (products.length < 2) return new Set<string>();
    const [first, ...rest] = products.map(
      (product) => new Set(toList(product.occasion)),
    );
    return new Set(
      [...first].filter((type) => rest.every((set) => set.has(type))),
    );
  }, [products]);

  const openCart = (product: Product, mode: "cart" | "buyNow") => {
    setCartProduct({
      _id: product._id,
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      discountPrice: product.discountPrice,
      deal: product.deal,
      mainImageUrl: product.mainImageUrl,
      rating: product.rating,
      brand: product.brand,
      size: product.size,
      isAvailable: product.isAvailable,
      productCategory: product.productCategory,
      totalSold: 0,
      variants: (product.variants ?? []).map((variant: any) =>
        typeof variant === "string" ? variant : variant?._id,
      ),
    });
    setCartMode(mode);
    setShowCartModal(true);
  };

  const rows: Row[] = [
    {
      key: "price",
      label: "Price",
      value: (product) => String(finalPrice(product)),
      render: (product) => (
        <OfferPrice
          price={product.price}
          discountPrice={product.discountPrice}
          showTag
          className="text-base font-bold text-[#6b1030]"
        />
      ),
    },
    {
      key: "rating",
      label: "Rating",
      value: (product) => `${product.rating ?? 0}/${product.reviewCount ?? 0}`,
      render: (product) =>
        product.rating ? (
          <span className="inline-flex items-center gap-1.5 text-sm">
            <FiStar className="fill-amber-400 text-amber-400" />
            <span className="font-semibold text-gray-900">
              {Number(product.rating).toFixed(1)}
            </span>
            <span className="text-xs text-gray-500">
              ({product.reviewCount ?? 0} reviews)
            </span>
          </span>
        ) : (
          <span className="text-sm text-gray-400">No reviews yet</span>
        ),
    },
    {
      key: "stock",
      label: "Availability",
      value: (product) => String(Boolean(product.isAvailable)),
      render: (product) =>
        product.isAvailable ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> In
            stock
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" /> Out of
            stock
          </span>
        ),
    },
    {
      key: "size",
      label: "Size",
      value: (product) => product.size ?? "",
      render: (product) => <Text value={product.size} />,
    },
    {
      key: "brand",
      label: "Brand",
      value: (product) => product.brand ?? "",
      render: (product) => <Text value={product.brand} strong />,
    },
    {
      key: "category",
      label: "Category",
      value: (product) => product.productCategory ?? "",
      render: (product) => <Text value={product.productCategory} />,
    },
    {
      key: "origin",
      label: "Origin",
      value: (product) => product.origin ?? "",
      render: (product) => <Text value={product.origin} />,
    },
    {
      key: "occasion",
      label: "Occasion",
      value: (product) => toList(product.occasion).sort().join("|"),
      render: (product) =>
        toList(product.occasion).length ? (
          <div className="flex flex-wrap gap-1">
            {toList(product.occasion).map((type) => (
              <span
                key={type}
                title={
                  sharedOccasions.has(type)
                    ? "Every product here suits this"
                    : undefined
                }
                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                  sharedOccasions.has(type)
                    ? "bg-[#8a1538] text-white"
                    : "bg-[#fbeff2] text-[#6b1030]"
                }`}
              >
                {type}
              </span>
            ))}
          </div>
        ) : (
          <Text />
        ),
    },
    {
      key: "concern",
      label: "Targets",
      value: (product) => toList(product.fabric).sort().join("|"),
      render: (product) => {
        const concerns = toList(product.fabric);
        return concerns.length ? (
          <div className="flex flex-wrap gap-1">
            {concerns.map((concern) => (
              <span
                key={concern}
                className="rounded-full border border-[#ecd8dd] bg-white px-2 py-0.5 text-[11px] text-gray-700"
              >
                {concern}
              </span>
            ))}
          </div>
        ) : (
          <Text />
        );
      },
    },
    {
      key: "ingredients",
      label: "Fabric & weave",
      long: true,
      value: (product) => stripHtml(product.ingredients),
      render: (product) => <Text value={stripHtml(product.ingredients)} />,
    },
    {
      key: "howToUse",
      label: "Care instructions",
      long: true,
      value: (product) => stripHtml(product.howToUse),
      render: (product) => <Text value={stripHtml(product.howToUse)} />,
    },
  ];

  const visibleRows =
    onlyDifferences && products.length > 1
      ? rows.filter(
          (row) => new Set(products.map((product) => row.value(product))).size > 1,
        )
      : rows;

  const canAddMore = slugs.length < COMPARE_LIMIT;
  const columnClass = "min-w-[180px] w-[220px] px-3 align-top md:min-w-[220px]";

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 py-4">
      {/* -------------------------------- header -------------------------------- */}
      <div className="flex flex-col gap-4 rounded-3xl bg-gradient-to-br from-[#fbeff2] via-[#f8e5ea] to-[#f3d3db] p-5 md:flex-row md:items-end md:justify-between md:p-7">
        <div className="max-w-xl">
          <h1 className="text-2xl font-bold text-[#491824] md:text-3xl">
            Compare products
          </h1>
          <p className="mt-1 text-sm text-[#6b1030]/80">
            Put up to {COMPARE_LIMIT} products side by side — price, occasion,
            ingredients and more — then add your pick straight to the cart.
          </p>
        </div>
        <div className="w-full md:max-w-md">
          <CompareProductSearch
            selected={slugs}
            onAdd={addProduct}
            autoFocus={!slugs.length}
          />
          <p className="mt-2 text-right text-xs text-[#6b1030]/70">
            {slugs.length} of {COMPARE_LIMIT} selected
          </p>
        </div>
      </div>

      {missing.length ? (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-amber-50 px-4 py-2.5 text-sm text-amber-800">
          <span>
            {missing.length === 1
              ? "One product is no longer available and was left out."
              : `${missing.length} products are no longer available and were left out.`}
          </span>
          <button
            type="button"
            onClick={() =>
              setSlugs(slugs.filter((slug) => !missing.includes(slug)))
            }
            className="shrink-0 font-semibold underline"
          >
            Remove
          </button>
        </div>
      ) : null}

      {/* ------------------------------ empty state ----------------------------- */}
      {!slugs.length ? (
        <div className="rounded-3xl border border-[#eed9de] bg-white p-4 md:p-6">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {Array.from({ length: COMPARE_LIMIT }, (_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setShowAddModal(true)}
                className="group flex aspect-[3/4] w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#e7cad1] p-4 text-center text-[#8a1538] transition hover:border-[#8a1538] hover:bg-[#fbeff2]"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fbeff2] text-2xl transition group-hover:scale-110 group-hover:bg-white">
                  <FiPlus />
                </span>
                <span className="mt-3 text-sm font-semibold">
                  Add product {index + 1}
                </span>
                <span className="mt-0.5 text-xs font-normal text-gray-400">
                  {index < 2 ? "Tap to search" : "Optional"}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-5 text-center text-sm text-gray-500">
            Pick two or more to see them side by side, or tap
            &ldquo;Compare&rdquo; on any product page.{" "}
            <Link
              href={ROUTES.PRODUCTS.HOME}
              className="font-semibold text-[#8a1538] underline-offset-2 hover:underline"
            >
              Browse products
            </Link>
          </p>
        </div>
      ) : (
        <>
          {/* ----------------------------- controls ----------------------------- */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
              <span
                className={`relative h-5 w-9 rounded-full transition ${
                  onlyDifferences ? "bg-[#8a1538]" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
                    onlyDifferences ? "left-[18px]" : "left-0.5"
                  }`}
                />
              </span>
              <input
                type="checkbox"
                className="sr-only"
                checked={onlyDifferences}
                onChange={(event) => setOnlyDifferences(event.target.checked)}
              />
              Show only differences
            </label>
            <button
              type="button"
              onClick={() => setSlugs([])}
              className="flex items-center gap-1.5 text-sm font-medium text-gray-500 transition hover:text-rose-600"
            >
              <FiTrash2 /> Clear all
            </button>
          </div>

          {/* ------------------------------- table ------------------------------ */}
          <div className="overflow-x-auto rounded-3xl border border-[#ecd8dd] bg-white shadow-sm">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#efdce1]">
                  <th className="sticky left-0 z-10 w-[110px] min-w-[110px] bg-white px-3 py-4 align-bottom md:w-[160px] md:min-w-[160px] md:px-5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                      {products.length} product{products.length === 1 ? "" : "s"}
                    </span>
                  </th>
                  {products.map((product) => (
                    <th key={product._id} className={`${columnClass} py-4`}>
                      <div className="relative flex flex-col">
                        <button
                          type="button"
                          onClick={() => removeProduct(product.slug)}
                          aria-label={`Remove ${product.name}`}
                          className="absolute right-0 top-0 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-gray-400 shadow ring-1 ring-black/5 transition hover:text-rose-600"
                        >
                          <FiX />
                        </button>
                        <Link
                          href={ROUTES.PRODUCTS.VIEW(product.slug)}
                          className="group"
                        >
                          <div className="relative mb-3 aspect-square w-full overflow-hidden rounded-2xl bg-[#f9f2f4]">
                            <Image
                              src={generateProductImage(product.mainImageUrl)}
                              alt={product.name}
                              fill
                              sizes="220px"
                              className="object-contain p-3 transition duration-300 group-hover:scale-105"
                            />
                            <div className="absolute left-2 top-2 flex flex-col gap-1">
                              {product._id === bestPriceId ? (
                                <Badge tone="emerald" icon={<FiAward />}>
                                  Best price
                                </Badge>
                              ) : null}
                              {product._id === topRatedId ? (
                                <Badge tone="amber" icon={<FiStar />}>
                                  Top rated
                                </Badge>
                              ) : null}
                            </div>
                          </div>
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8a1538]">
                            {product.brand}
                          </p>
                          <p className="line-clamp-2 text-sm font-semibold leading-snug text-gray-900 group-hover:text-[#6b1030]">
                            {product.name}
                          </p>
                        </Link>
                        <div className="mt-3 flex flex-col gap-2">
                          <button
                            type="button"
                            disabled={!product.isAvailable}
                            onClick={() => openCart(product, "cart")}
                            className="flex items-center justify-center gap-1.5 rounded-full border border-[#8a1538] px-3 py-2 text-xs font-semibold text-[#8a1538] transition hover:bg-[#fbeff2] disabled:cursor-not-allowed disabled:border-gray-200 disabled:text-gray-400 disabled:hover:bg-transparent"
                          >
                            <FiShoppingCart /> Add to cart
                          </button>
                          <button
                            type="button"
                            disabled={!product.isAvailable}
                            onClick={() => openCart(product, "buyNow")}
                            className="flex items-center justify-center gap-1.5 rounded-full bg-primary px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#6b1030] disabled:cursor-not-allowed disabled:bg-gray-300"
                          >
                            <FiZap /> Buy now
                          </button>
                        </div>
                      </div>
                    </th>
                  ))}
                  {/* Skeleton columns while products load. */}
                  {isLoading
                    ? slugs
                        .slice(products.length)
                        .filter((slug) => !missing.includes(slug))
                        .map((slug) => (
                          <th key={slug} className={`${columnClass} py-4`}>
                            <div className="aspect-square w-full animate-pulse rounded-2xl bg-gray-100" />
                            <div className="mt-3 h-3 w-1/2 animate-pulse rounded bg-gray-100" />
                            <div className="mt-2 h-4 w-full animate-pulse rounded bg-gray-100" />
                          </th>
                        ))
                    : null}
                  {canAddMore && !isLoading ? (
                    <th className={`${columnClass} py-4`}>
                      <button
                        type="button"
                        onClick={() => setShowAddModal(true)}
                        className="group flex aspect-square w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#e7cad1] p-4 text-center text-[#8a1538] transition hover:border-[#8a1538] hover:bg-[#fbeff2]"
                      >
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fbeff2] text-2xl transition group-hover:scale-110 group-hover:bg-white">
                          <FiPlus />
                        </span>
                        <span className="mt-3 text-sm font-semibold">
                          Add a product
                        </span>
                        <span className="mt-0.5 text-xs font-normal text-gray-400">
                          {COMPARE_LIMIT - slugs.length} more can be added
                        </span>
                      </button>
                    </th>
                  ) : null}
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row, index) => (
                  <tr
                    key={row.key}
                    className={index % 2 ? "bg-[#fcf7f8]" : "bg-white"}
                  >
                    <th
                      scope="row"
                      className={`sticky left-0 z-10 px-3 py-3.5 align-top text-xs font-semibold uppercase tracking-wide text-[#6b1030] md:px-5 ${
                        index % 2 ? "bg-[#fcf7f8]" : "bg-white"
                      }`}
                    >
                      {row.label}
                      {row.long ? (
                        <button
                          type="button"
                          onClick={() =>
                            setExpanded((prev) => ({
                              ...prev,
                              [row.key]: !prev[row.key],
                            }))
                          }
                          className="mt-1 block text-[11px] font-medium normal-case tracking-normal text-[#8a1538] hover:underline"
                        >
                          {expanded[row.key] ? "Show less" : "Show more"}
                        </button>
                      ) : null}
                    </th>
                    {products.map((product) => (
                      <td
                        key={product._id}
                        className={`${columnClass} py-3.5 text-sm text-gray-700`}
                      >
                        <div
                          className={
                            row.long && !expanded[row.key] ? "line-clamp-4" : ""
                          }
                        >
                          {row.render(product)}
                        </div>
                      </td>
                    ))}
                    {isLoading
                      ? slugs
                          .slice(products.length)
                          .filter((slug) => !missing.includes(slug))
                          .map((slug) => (
                            <td key={slug} className={`${columnClass} py-3.5`}>
                              <div className="h-4 w-3/4 animate-pulse rounded bg-gray-100" />
                            </td>
                          ))
                      : null}
                    {canAddMore && !isLoading ? <td className={columnClass} /> : null}
                  </tr>
                ))}
                {onlyDifferences && !visibleRows.length ? (
                  <tr>
                    <td
                      colSpan={products.length + 2}
                      className="px-5 py-8 text-center text-sm text-gray-500"
                    >
                      These products match on everything compared here.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          {products.length === 1 ? (
            <p className="text-center text-sm text-gray-500">
              Add at least one more product to compare.
            </p>
          ) : null}
        </>
      )}

      {showAddModal ? (
        <Modal showModal={showAddModal} setShowModal={setShowAddModal}>
          <div className="w-[min(92vw,560px)] rounded-3xl bg-white p-5 text-left shadow-2xl md:p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Add a product to compare
                </h2>
                <p className="text-xs text-gray-500">
                  {slugs.length} of {COMPARE_LIMIT} selected
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <FiX />
              </button>
            </div>
            <CompareProductSearch
              selected={slugs}
              onAdd={(slug) => {
                addProduct(slug);
                setShowAddModal(false);
              }}
              autoFocus
              inline
            />
          </div>
        </Modal>
      ) : null}

      {showCartModal && cartProduct ? (
        <Modal showModal={showCartModal} setShowModal={setShowCartModal}>
          <AddToCartModal
            product={cartProduct}
            handleClose={() => setShowCartModal(false)}
            accessToken={accessToken}
            mode={cartMode}
            createdFrom={COMPARE_ORIGIN}
          />
        </Modal>
      ) : null}
    </div>
  );
};

const Text = ({ value, strong }: { value?: unknown; strong?: boolean }) => {
  const text = toList(value).join(", ");
  return text ? (
    <span className={strong ? "font-semibold text-gray-900" : ""}>{text}</span>
  ) : (
    <span className="text-gray-300">—</span>
  );
};

const Badge = ({
  tone,
  icon,
  children,
}: {
  tone: "emerald" | "amber";
  icon: React.ReactNode;
  children: React.ReactNode;
}) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold shadow-sm ${
      tone === "emerald"
        ? "bg-emerald-500 text-white"
        : "bg-amber-400 text-amber-950"
    }`}
  >
    {icon}
    {children}
  </span>
);

export default CompareOverview;
