"use client";
import TitleViewer from "@/Components/ReusableComponents/TitleViewer/TitleViewer";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { SingleProductResponse } from "@/Types/productTypes";
import { gtmDataLayerDataPass } from "@/lib/gtm";
import { getRelatedProductListApi } from "@/services/productsServices";
import { useQuery } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import { Suspense, useContext, useEffect, useState } from "react";
import SingleProductImageViewerTwo from "../SingleProductDetailsOverview/SingleProductImageViewerTwo";
import { ShortDescription } from "./ProductDetailsUI";
import ProductDetailsWithCartAndOtherIconsTwo from "./ProductDetailsWithCartAndOtherIconsTwo";

const ProductsListViewer = dynamic(
  () =>
    import(
      "@/Components/ReusableComponents/ProductsListViewer/ProductsListViewer"
    ),
);

const VerticalProductListViewer = dynamic(
  () =>
    import(
      "@/Components/ReusableComponents/ProductsListViewer/VerticleProductListViewer"
    ),
);

const LinkedProductPart = dynamic(
  () => import("../SingleProductDetailsOverview/LinkedProductPart"),
);
const ProductDescriptionTabs = dynamic(
  () => import("../SingleProductDetailsOverview/ProductDescriptionTabs"),
);

interface Props {
  productId: string;
  accessToken: string;
  productDetails: SingleProductResponse;
}
const SingleProductDetailsOverviewTwo = ({
  accessToken,
  productDetails,
}: Props) => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const { userHeaderDetails }: ContextDataType = useContext(LocalDataContext);
  const [shouldFetchRelated, setShouldFetchRelated] = useState(false);

  const { api, getKey } = getRelatedProductListApi({
    productId: productDetails?.result?._id ?? "",
    category: productDetails?.result?.productCategory,
    brand: productDetails?.result?.brand,
  });
  const { data: relatedData, isLoading: isRelatedProductsLoading } = useQuery({
    queryKey: getKey(),
    queryFn: api,
    enabled: shouldFetchRelated && Boolean(productDetails?.result?.slug),
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  useEffect(() => {
    if (productDetails) {
      const props = {
        event: "view_content",
        value: productDetails?.result?.discountPrice,
        user_log_in_status: userHeaderDetails?.userDetails?.name
          ? "logged in"
          : "not logged in",
        user_id: userHeaderDetails?.userDetails?._id ?? "",
        user_name: userHeaderDetails?.userDetails?.name ?? "",
        user_phone_number: userHeaderDetails?.userDetails?.mobileNumber ?? "",
        user_email: userHeaderDetails?.userDetails?.email ?? "",
        user_zip: userHeaderDetails?.userDetails?.zipCode ?? "",
        user_district: userHeaderDetails?.userDetails?.district ?? "",
        items: [
          {
            item_id: productDetails?.result?.id,
            item_name: productDetails?.result?.name,
            price: productDetails?.result?.discountPrice,
            item_brand: productDetails?.result?.brand,
            item_category: productDetails?.result?.productCategory,
            slug: productDetails?.result?.slug,
            sku: productDetails?.result?.id?.replace(/^[A-Z]+-/, ""),
          },
        ],
      };
      gtmDataLayerDataPass(props);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productDetails]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShouldFetchRelated(true);
    }, 800);

    return () => window.clearTimeout(timer);
  }, []);

  /* const breadcrumbItems: BreadcrumbItem[] = useMemo(() => {
    const items: BreadcrumbItem[] = [
      { label: "Home", href: ROUTES.HOME },
      { label: "Products", href: ROUTES.PRODUCTS.HOME },
    ];

    if (
      productDetails?.result?.categorySlug &&
      productDetails?.result?.productCategory
    ) {
      items.push({
        label: productDetails?.result?.productCategory,
        href: ROUTES.PRODUCTS.CATEGORY(
          productDetails?.result?.categorySlug?.toLowerCase(),
        ),
      });
    } else if (
      productDetails?.result?.brandSlug &&
      productDetails?.result?.brand
    ) {
      items.push({
        label: productDetails?.result?.brand,
        href: ROUTES.BRANDS.VIEW(productDetails?.result?.brandSlug),
      });
    }

    items.push({
      label: productDetails?.result?.name || "Product",
      current: true,
    });
    return items;
  }, [productDetails?.result]); */

  const [descriptionExpanded, setDescriptionExpanded] = useState(false);

  return (
    <div className="mt-2">
      <div className="pb-4 pt-0">
        {/* top part  */}
        <div className="grid grid-cols-12 gap-2">
          <div className=" col-span-12 rounded-lg border-2 px-2 py-2 shadow-lg md:px-3 md:py-4 lg:col-span-9">
            {/* <Breadcrumbs items={breadcrumbItems} className="mb-2" /> */}
            <div className="grid grid-cols-12 gap-2">
              {/* Left Part */}
              <div className="col-span-12 sm:col-span-5 md:col-span-5 lg:col-span-5 xl:col-span-5 2xl:col-span-5">
                <SingleProductImageViewerTwo
                  productDetails={productDetails.result}
                />
                {/* ── Short description ── */}
                <div className="mt-2 hidden md:block">
                  <ShortDescription
                    text={productDetails?.result?.details ?? ""}
                    expanded={descriptionExpanded}
                    onToggle={() => setDescriptionExpanded((v) => !v)}
                  />
                </div>
              </div>
              {/* Right Part */}
              <div className="col-span-12 sm:col-span-7 md:col-span-7 lg:col-span-7 xl:col-span-7 2xl:col-span-7">
                <ProductDetailsWithCartAndOtherIconsTwo
                  productDetails={productDetails?.result}
                  accessToken={accessToken}
                />
              </div>
            </div>
            <div className="mt-4">
              {productDetails?.result?.linkedProduct?.slug ? (
                <Suspense fallback={null}>
                  <LinkedProductPart
                    productDetails={productDetails?.result}
                    accessToken={accessToken}
                  />
                </Suspense>
              ) : (
                ""
              )}
            </div>
          </div>
          <div className="col-span-3 hidden rounded-lg border-2 px-2 py-2 shadow-lg md:px-3 md:py-4 lg:block">
            <div className="border-primary mb-2 flex gap-2 border-b-2 pb-1 pr-8">
              <h2 className="font-semibold md:text-lg lg:text-xl xl:text-2xl ">
                Related
              </h2>
              <h2 className="font-semibold text-[#8a1538] md:text-lg lg:text-xl xl:text-2xl">
                Products
              </h2>
            </div>
            <Suspense
              fallback={
                <div className="min-h-[420px] rounded-lg bg-white/60" />
              }
            >
              <VerticalProductListViewer
                productList={
                  productDetails?.result?.relatedProducts?.length
                    ? productDetails?.result?.relatedProducts
                    : relatedData?.result?.relatedProducts
                }
                loading={
                  productDetails?.result?.relatedProducts
                    ? false
                    : isRelatedProductsLoading
                }
                accessToken={accessToken}
              />
            </Suspense>
          </div>
        </div>
        {/* Bottom Part - Tabs */}
        <Suspense
          fallback={
            <div className="mt-4 min-h-[280px] rounded-lg border-2 p-4 shadow-lg" />
          }
        >
          <ProductDescriptionTabs
            productDetails={productDetails}
            relatedProducts={
              productDetails?.result?.relatedProducts?.length
                ? productDetails?.result?.relatedProducts
                : relatedData?.result?.relatedProducts
            }
            sameBrandProducts={relatedData?.result?.sameBrandProducts}
          />
        </Suspense>
      </div>
      <div className="hidden md:block">
        <div className="py-4">
          <TitleViewer
            titleTwo="Same Brand"
            titleOne="From"
            seeAllButton={false}
          />
          <Suspense
            fallback={<div className="min-h-[220px] rounded-lg bg-white/60" />}
          >
            <ProductsListViewer
              productList={relatedData?.result?.sameBrandProducts}
              loading={isRelatedProductsLoading}
              accessToken={accessToken}
              xxl={6}
              xl={5}
              lg={4}
              md={3}
              sm={2}
            />
          </Suspense>
        </div>
      </div>
      <div className="block md:hidden">
        <div className="py-4">
          <TitleViewer
            titleTwo="Related Products"
            titleOne=""
            seeAllButton={false}
          />
          <Suspense
            fallback={<div className="min-h-[220px] rounded-lg bg-white/60" />}
          >
            <ProductsListViewer
              productList={
                productDetails?.result?.relatedProducts?.length
                  ? productDetails?.result?.relatedProducts
                  : relatedData?.result?.relatedProducts
              }
              loading={
                productDetails?.result?.relatedProducts
                  ? false
                  : isRelatedProductsLoading
              }
              accessToken={accessToken}
              xxl={6}
              xl={5}
              lg={4}
              md={3}
              sm={2}
            />
          </Suspense>
        </div>
        <div className="py-4">
          <TitleViewer
            titleTwo="From Same Brand"
            titleOne=""
            seeAllButton={false}
          />
          <Suspense
            fallback={<div className="min-h-[220px] rounded-lg bg-white/60" />}
          >
            <ProductsListViewer
              productList={relatedData?.result?.sameBrandProducts}
              loading={isRelatedProductsLoading}
              accessToken={accessToken}
              xxl={6}
              xl={5}
              lg={4}
              md={3}
              sm={2}
            />
          </Suspense>
        </div>
      </div>
    </div>
  );
};

export default SingleProductDetailsOverviewTwo;
