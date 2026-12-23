"use client";
import Breadcrumbs, {
  BreadcrumbItem,
} from "@/Components/ReusableComponents/Breadcrumbs/Breadcrumbs";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleBrand } from "@/services/bannerBrandCategoryServices";
import { ProductListType } from "@/Types/productTypes";
import { useMoreProducts } from "@/hooks/useMoreProducts";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useContext, useEffect, useMemo, useState } from "react";
import { IoIosFunnel } from "react-icons/io";
import CustomDropdown from "../ReusableComponents/CustomDropdown/CustomDropdown";
import LeftSideFilterSlider from "../ReusableComponents/LeftSideFilterSlider/LeftSideFilterSlider";
import ProductsListSkeleton from "../ReusableComponents/Loaders/ProductListSkeleton";
import ProductFilterOptions from "../ReusableComponents/ProductFilterOptions/ProductFilterOptions";
import { EmptyProductCollection } from "../ReusableComponents/ProductsListViewer/EmptyProductCollection";
import ProductsListViewer from "../ReusableComponents/ProductsListViewer/ProductsListViewer";
import AboutSarees from "./AboutSarees";
import ListingDescription from "./ListingDescription";
import ListingHeader from "./ListingHeader";
import { Option } from "../utils/filterOptionData";
interface Props {
  accessToken: string;
  data: ProductListType;
  pageType: string;
  brandName?: string;
  categoryName?: string;
  originName?: string;
  originSlug?: string;
  description?: string;
  banner?: string;
  /** The page's one <h1>, e.g. "Anua Products in Bangladesh". */
  heading?: string;
  /** Display name for the breadcrumb (brand/category pages pass a slug). */
  displayName?: string;
  /** A level between "Home" and this page, e.g. the main category. */
  parentCrumb?: { label: string; href: string };
}

/**
 * Admin-written descriptions usually open with their own <h1>. The page now
 * renders the <h1>, so these become <h2> to keep exactly one per page.
 */
const demoteHeadings = (html: string) =>
  html.replace(/<(\/?)h1(?=[\s>])/gi, "<$1h2");
const ProductsPage = ({
  accessToken,
  data,
  pageType,
  brandName,
  categoryName,
  description,
  banner,
  originSlug,
  originName,
  heading,
  displayName,
  parentCrumb,
}: Props) => {
  const { brands, categories }: ContextDataType = useContext(LocalDataContext);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [openFilterSlider, setOpenFilterSlider] = useState<boolean>(false);
  /**
   * Start "loaded" whenever the server already handed us products.
   *
   * This began as `useState(true)` and only flipped to false inside an effect —
   * and effects do not run during server rendering. So every listing page
   * (products, category, brand, main-category, origin, search) server-rendered
   * the skeleton instead of the grid, and the initial HTML contained zero
   * `<a href="/product/...">` links. The product data was already on the props;
   * only this flag was hiding it. Crawlers that do not execute JavaScript could
   * not reach a single product from any listing page.
   */
  const [isLoading, setIsLoading] = useState(!data?.results?.length);

  const [brandsList, setBrandsList] = useState<Option[]>();
  const [categoriesList, setCategoriesList] = useState<Option[]>();

  const brand = searchParams.get("brand") || "";
  const productType = searchParams.get("productType") || "";
  const category = searchParams.get("category") || "";
  const occasion = searchParams.get("occasion") || "";
  const fabric = searchParams.get("fabric") || "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const size = searchParams.get("size") || "";

  useEffect(() => {
    if (data) {
      setIsLoading(false);
    }
  }, [data]);

  /** Same filters the server used for the first page. */
  const listFilter = useMemo(() => {
    const params = new URLSearchParams();
    const add = (key: string, value?: string) => {
      if (value) params.set(key, value);
    };
    add("size", size);
    if (pageType === "brand") add("brand", brandName);
    else if (pageType === "category") add("productCategory", categoryName);
    else if (pageType === "main-category") add("productType", categoryName);
    else if (pageType === "origin") add("origin", originName || originSlug);
    else {
      add("productCategory", category);
      add("productType", productType);
      add("occasion", occasion);
      add("brand", brand);
      add("fabric", fabric);
    }
    return params.toString();
  }, [
    brand,
    brandName,
    category,
    categoryName,
    fabric,
    occasion,
    originName,
    originSlug,
    pageType,
    productType,
    size,
  ]);

  const {
    products: productList,
    hasMore,
    nextPage,
    isLoadingMore,
    isError: loadMoreFailed,
    loadMore,
    endRef,
  } = useMoreProducts({ firstPage: data, startPage: page, filter: listFilter });

  /** A real address for each page, for search engines and without JavaScript. */
  const pageHref = (value: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value > 1) params.set("page", String(value));
    else params.delete("page");
    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  const handleChangeBrand = (value: string) => {
    const params = new URLSearchParams();
    if (value) params.set("brand", value);
    if (productType) params.set("productType", productType);
    if (category) params.set("category", category);
    if (occasion) params.set("occasion", occasion);
    if (fabric) params.set("fabric", fabric);
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  };

  const handleChangeCategory = (value: string) => {
    const params = new URLSearchParams();
    if (brand) params.set("brand", brand);
    if (productType) params.set("productType", productType);
    if (value) params.set("category", value);
    if (occasion) params.set("occasion", occasion);
    if (fabric) params.set("fabric", fabric);
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  };

  useEffect(() => {
    if (brands) {
      const brandsData = brands.map((single: SingleBrand) => {
        return {
          value: single.slug,
          label: single.name,
        };
      });
      setBrandsList(brandsData);
    }
  }, [brands]);
  useEffect(() => {
    if (categories) {
      const brandsData = categories.map((single: SingleBrand) => {
        return {
          value: single.slug,
          label: single.name,
        };
      });
      setCategoriesList(brandsData);
    }
  }, [categories]);

  /** "bath-body-care" -> "Bath Body Care", for trails fed a slug. */
  const humanizeSlug = (value: string) =>
    value
      .split("-")
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

  /** The products page names itself after its filters: "Eid Silk Sarees". */
  const filterWords = [occasion, fabric].filter(Boolean).join(" ");
  const pageHeading =
    heading ||
    (pageType !== "products"
      ? originName || ""
      : filterWords
        ? `${filterWords} Sarees`
        : category
          ? categoriesList?.find((c) => c.value === category)?.label ||
            humanizeSlug(category)
          : brand
            ? `${brandsList?.find((b) => b.value === brand)?.label || humanizeSlug(brand)} Sarees`
            : productType
              ? humanizeSlug(productType)
              : "All Sarees");
  const total = Number(data?.count) || 0;
  const headerPhotos = Array.from(
    new Set((data?.results ?? []).map((p) => p.mainImageUrl).filter(Boolean)),
  ).slice(0, 6);

  const breadcrumbItems: BreadcrumbItem[] = useMemo(() => {
    const items: BreadcrumbItem[] = [{ label: "Home", href: ROUTES.HOME }];

    if (pageType === "brand" && brandName) {
      items.push({ label: "Brands", href: ROUTES.BRANDS.HOME });
      items.push({ label: displayName || brandName, current: true });
      return items;
    }

    if (pageType === "category" && categoryName) {
      // Home › Sarees › Jamdani when the main category is known.
      items.push(
        parentCrumb
          ? { label: parentCrumb.label, href: parentCrumb.href }
          : { label: "Categories", href: ROUTES.CATEGORIES },
      );
      items.push({
        label: displayName || humanizeSlug(categoryName),
        current: true,
      });
      return items;
    }

    // The category and origin pages pass a slug rather than a display name, so
    // these two branches title-case it for the visible trail.
    if (pageType === "main-category" && categoryName) {
      items.push({ label: "Categories", href: ROUTES.CATEGORIES });
      items.push({
        label: displayName || humanizeSlug(categoryName),
        current: true,
      });
      return items;
    }

    if (pageType === "origin" && (originName || originSlug)) {
      items.push({ label: "Products", href: ROUTES.PRODUCTS.HOME });
      items.push({
        label: originName || humanizeSlug(originSlug ?? ""),
        current: true,
      });
      return items;
    }

    items.push({
      label: "Products",
      href: ROUTES.PRODUCTS.HOME,
      current: true,
    });
    return items;
  }, [
    brandName,
    categoryName,
    originName,
    originSlug,
    pageType,
    displayName,
    parentCrumb,
  ]);

  return (
    <div>
      <div className="flex flex-col gap-4 md:pt-2">
        {/* The main products page is one step from home; no trail needed. */}
        {pageType !== "products" ? (
          <div className="hidden md:block">
            <Breadcrumbs items={breadcrumbItems} className="mt-2" />
          </div>
        ) : null}
        {pageHeading ? (
          <ListingHeader
            title={pageHeading}
            total={total}
            photos={headerPhotos}
            banner={banner}
          />
        ) : null}
        <div className="hidden md:block">
          <ProductFilterOptions
            pageType={pageType}
            brandName={brandName}
            categoryName={categoryName}
          />
        </div>

        <div className="w-full">
          <div className="mb-3 flex w-full items-center gap-2 md:hidden">
            <button
              onClick={() => setOpenFilterSlider(true)}
              className="flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#8a1538] px-4 text-sm font-semibold text-white transition-colors max-[359px]:px-3 hover:bg-[#6b1030] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8a1538] focus-visible:ring-offset-2"
            >
              <IoIosFunnel size={18} />
              Filters
            </button>
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <CustomDropdown
                options={brandsList?.length
                    ? [{ value: "", label: "All brands" }, ...brandsList]
                    : []}
                selectedValue={brand ? brand : ""}
                onSelect={handleChangeBrand}
                width="130px"
                placeholder="Brand"
              />
              <CustomDropdown
                options={
                  categoriesList?.length
                    ? [{ value: "", label: "All categories" }, ...categoriesList]
                    : []
                }
                selectedValue={category ? category : ""}
                onSelect={handleChangeCategory}
                width="130px"
                placeholder="Category"
              />
            </div>
          </div>
          {page > 1 ? (
            <div className="mb-4 flex justify-center">
              <Link href={pageHref(1)} prefetch={false} className="more-link">
                Show from the first page
              </Link>
            </div>
          ) : null}
          {productList?.length ? (
            <ProductsListViewer
              productList={productList}
              loading={isLoading}
              accessToken={accessToken}
              xxl={5}
              xl={5}
              lg={4}
              md={3}
              sm={2}
            />
          ) : (
            <EmptyProductCollection
              title={
                pageType === "brand"
                  ? "No products for this brand yet"
                  : pageType === "category"
                    ? "No products in this category yet"
                    : pageType === "origin"
                      ? "No products from this origin yet"
                      : "No products match these filters"
              }
            />
          )}
          {hasMore ? (
            <div ref={endRef} className="mb-8 mt-3 md:mt-4">
              {loadMoreFailed && !isLoadingMore ? (
                <p role="alert" className="m-0 mb-3 text-center text-sm text-gray-700">
                  More sarees could not load. Check your connection.
                </p>
              ) : (
                // Only seen when someone outruns the preloading.
                <ProductsListSkeleton oneRow />
              )}
              <div className="flex justify-center">
                <Link
                  href={pageHref(nextPage)}
                  prefetch={false}
                  className={`more-link ${
                    loadMoreFailed && !isLoadingMore
                      ? ""
                      : "sr-only focus:not-sr-only"
                  }`}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                    e.preventDefault();
                    loadMore();
                  }}
                >
                  {loadMoreFailed ? "Try again" : "Show more sarees"}
                </Link>
              </div>
            </div>
          ) : (
            <div className="h-8" />
          )}

          {description ? (
            <ListingDescription html={demoteHeadings(description)} />
          ) : (
            <AboutSarees photo={data?.results?.at(-1)?.mainImageUrl} />
          )}

          {/* {description ? (
            <div className="mt-4">
              <div
                dangerouslySetInnerHTML={{
                  __html: description ? description : "<p>No content</p>",
                }}
                className="textStyle"
              />
            </div>
          ) : (
            ""
          )} */}
        </div>
      </div>
      <LeftSideFilterSlider
        openFilterSlider={openFilterSlider}
        setOpenFilterSlider={setOpenFilterSlider}
        pageType={pageType}
        brandName={brandName}
        categoryName={categoryName}
      />
    </div>
  );
};

export default ProductsPage;
