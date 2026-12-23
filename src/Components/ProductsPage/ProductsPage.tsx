"use client";
import Breadcrumbs, {
  BreadcrumbItem,
} from "@/Components/ReusableComponents/Breadcrumbs/Breadcrumbs";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { BASE_URL } from "@/environment/environment";
import { ROUTES } from "@/Routes";
import { SingleBrand } from "@/services/bannerBrandCategoryServices";
import { ProductListType, SingleProductOfList } from "@/Types/productTypes";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { IoIosFunnel } from "react-icons/io";
import CustomDropdown from "../ReusableComponents/CustomDropdown/CustomDropdown";
import LeftSideFilterSlider from "../ReusableComponents/LeftSideFilterSlider/LeftSideFilterSlider";
import CustomPagination from "../ReusableComponents/PaginationComponent/CustomPagination";
import ProductFilterOptions from "../ReusableComponents/ProductFilterOptions/ProductFilterOptions";
import { EmptyProductCollection } from "../ReusableComponents/ProductsListViewer/EmptyProductCollection";
import ProductsListViewer from "../ReusableComponents/ProductsListViewer/ProductsListViewer";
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
  const page = searchParams.get("page") || 1;
  const size = searchParams.get("size") || "";

  useEffect(() => {
    if (data) {
      setIsLoading(false);
    }
  }, [data]);

  const [productList, setProductList] = useState<SingleProductOfList[]>(
    data?.results ?? [],
  );
  const [loadedPage, setLoadedPage] = useState<number>(Number(page) || 1);
  const [totalPages, setTotalPages] = useState<number>(
    Number(data?.totalNoOfPages) || 1,
  );
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setProductList(data?.results ?? []);
    setLoadedPage(Number(page) || 1);
    setTotalPages(Number(data?.totalNoOfPages) || 1);
    setIsLoadingMore(false);
  }, [
    data,
    page,
    pageType,
    brandName,
    categoryName,
    brand,
    productType,
    category,
    occasion,
    fabric,
  ]);

  const hasMore = useMemo(
    () => loadedPage < totalPages,
    [loadedPage, totalPages],
  );

  const buildNextPageUrl = useCallback(
    (nextPage: number) => {
      const queryParams = new URLSearchParams();
      if (size) queryParams.append("size", size.toString());
      queryParams.append("page", nextPage.toString());

      if (pageType === "brand" && brandName) {
        queryParams.append("brand", brandName);
      } else if (pageType === "category" && categoryName) {
        queryParams.append("productCategory", categoryName);
      } else if (pageType === "origin" && originName) {
        queryParams.append("origin", originName);
      } else {
        if (category) queryParams.append("productCategory", category);
        if (productType) queryParams.append("productType", productType);
        if (occasion) queryParams.append("occasion", occasion);
        if (brand) queryParams.append("brand", brand);
        if (fabric) queryParams.append("fabric", fabric);
      }

      return `${BASE_URL}/products/get-all?${queryParams.toString()}`;
    },
    [
      brand,
      brandName,
      category,
      categoryName,
      pageType,
      productType,
      size,
      fabric,
      occasion,
      originName,
    ],
  );

  const loadMore = useCallback(async () => {
    if (isLoading || isLoadingMore || !hasMore) return;
    if (!BASE_URL) return;

    setIsLoadingMore(true);
    const nextPage = loadedPage + 1;

    try {
      const url = buildNextPageUrl(nextPage);
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load more products");
      const nextData: ProductListType = await res.json();

      setProductList((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        const appended = (nextData?.results ?? []).filter(
          (p) => !seen.has(p.id),
        );
        return [...prev, ...appended];
      });

      setLoadedPage(nextPage);
      setTotalPages(Number(nextData?.totalNoOfPages) || totalPages);
    } catch (e) {
      // silent fail: keep pagination as fallback
    } finally {
      setIsLoadingMore(false);
    }
  }, [
    buildNextPageUrl,
    hasMore,
    isLoading,
    isLoadingMore,
    loadedPage,
    totalPages,
  ]);

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el) return;
    if (!hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { root: null, rootMargin: "600px 0px", threshold: 0 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  const handlePageChange = (value: number) => {
    const buildQs = (basePath: string) => {
      const params = new URLSearchParams();
      if (value > 1) params.set("page", String(value));
      const qs = params.toString();
      return qs ? `${basePath}?${qs}` : basePath;
    };

    if (pageType === "brand") {
      router.push(buildQs(`/brand/${brandName}`));
    } else if (pageType === "category") {
      router.push(buildQs(`/category/${categoryName}`));
    } else if (pageType === "origin") {
      router.push(buildQs(`/origin/${originSlug}`));
    } else {
      const params = new URLSearchParams();
      if (value > 1) params.set("page", String(value));
      if (productType) params.set("productType", productType);
      if (brand) params.set("brand", brand);
      if (category) params.set("category", category);
      if (occasion) params.set("occasion", occasion);
      if (fabric) params.set("fabric", fabric);
      const qs = params.toString();
      router.push(qs ? `/products?${qs}` : "/products");
    }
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
          <div ref={loadMoreRef} className="h-6 w-full" />
          {isLoadingMore ? (
            <div className="flex w-full items-center justify-center py-3">
              <p className="text-sm font-medium text-gray-600">Loading more…</p>
            </div>
          ) : null}
          {Number(data?.totalNoOfPages) > 1 ? (
            <CustomPagination
              currentPage={Number(page)}
              totalPages={Number(data?.totalNoOfPages)}
              handlePageChange={handlePageChange}
            />
          ) : (
            ""
          )}

          <ListingDescription
            html={
              description ? demoteHeadings(description) : generalDescriptionText
            }
          />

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

const generalDescriptionText = `
<div style="font-family: Poppins, sans-serif; line-height: 1.7; color: #333; background: #fff; padding: 1.5rem; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
<h2 style="color: #8a1538; margin-bottom: 0.75rem;">Discover Authentic Sarees</h2>
<p style="margin-bottom: 1rem;">
Welcome to <strong>Bongoboti</strong> — your online destination for authentic Dhakai Jamdani, Tangail and Benarasi sarees in Bangladesh.
Whether you are searching for a wedding saree, an Eid or Puja outfit, or a light cotton for every day, we have curated a collection to suit every occasion.
</p>
<p style="margin-bottom: 1rem;">
Browse sarees by occasion, fabric or weave to find what suits you best. Every saree we feature is
<strong>100% genuine</strong>, carefully selected and priced transparently — so you can shop with confidence.
</p>
<h3 style="color: #8a1538; margin-top: 1.5rem; margin-bottom: 0.5rem;">Why Shop With Bongoboti?</h3>
<ul style="margin-left: 1.5rem; margin-bottom: 1rem; list-style-type: none; padding-left: 0;">
<li style="margin-bottom: 0.5rem;">✨ Authentic handloom sarees</li>
<li style="margin-bottom: 0.5rem;">✨ Easy navigation and secure online ordering</li>
<li style="margin-bottom: 0.5rem;">✨ Fair prices and regular offers</li>
<li style="margin-bottom: 0.5rem;">✨ Fast, reliable delivery across Bangladesh</li>
<li style="margin-bottom: 0.5rem;">✨ Helpful customer support</li>
</ul>
<p style="margin-top: 1rem;">
Start browsing today and find the saree that is right for your next celebration.
</p>
</div>
`;
