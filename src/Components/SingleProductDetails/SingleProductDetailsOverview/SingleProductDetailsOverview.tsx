"use client";
import Breadcrumbs from "@/Components/ReusableComponents/Breadcrumbs/Breadcrumbs";
import TitleViewer from "@/Components/ReusableComponents/TitleViewer/TitleViewer";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import {
  SingleProductOfList,
  SingleProductResponse,
} from "@/Types/productTypes";
import { gtmDataLayerDataPass } from "@/lib/gtm";
import dynamic from "next/dynamic";
import { Suspense, useContext, useEffect } from "react";
import ReactPlayer from "react-player";
import ProductDescriptionsAccordion from "./ProductDescriptionsAccordion";
import ProductDetailsWithCartAndOtherIcons from "./ProductDetailsWithCartAndOtherIcons";
import SingleProductImageViewerTwo from "./SingleProductImageViewerTwo";
import { useProductVariants } from "./useProductVariants";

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

const LinkedProductPart = dynamic(() => import("./LinkedProductPart"));
const ProductDescriptionTabs = dynamic(
  () => import("./ProductDescriptionTabs"),
);

interface Props {
  /** Home → category → product, built on the server alongside the
   * BreadcrumbList schema so both describe the same hierarchy. */
  breadcrumbTrail?: { label: string; href: string }[];
  productId: string;
  accessToken: string;
  productDetails: SingleProductResponse;
  /**
   * The two rails below, resolved on the server in `app/product/[slug]/page.tsx`
   * — this used to be a `get-related-products` request the browser fired 800ms
   * after mount.
   */
  relatedProducts?: SingleProductOfList[];
  sameBrandProducts?: SingleProductOfList[];
}
const SingleProductDetailsOverview = ({
  breadcrumbTrail,
  accessToken,
  productDetails,
  relatedProducts,
  sameBrandProducts,
}: Props) => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const { userHeaderDetails }: ContextDataType = useContext(LocalDataContext);

  // Shared between the image viewer and the cart panel.
  const { variantOptions, selectedVariant, selectedVariantId, selectVariant } =
    useProductVariants(productDetails?.result);

  // The product's own payload wins when it carries related products; the
  // dedicated endpoint's list is the fallback.
  const relatedList = productDetails?.result?.relatedProducts?.length
    ? productDetails?.result?.relatedProducts
    : relatedProducts;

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

  // The breadcrumb trail is built once on the server in
  // `app/product/[slug]/page.tsx` and shared with the BreadcrumbList schema, so
  // the visible trail and the structured data cannot drift apart.

  return (
    <div className="mt-2">
      <div className="pb-4 pt-0">
        {/* top part  */}
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-12 rounded-2xl border border-[#eddadf] bg-white px-3 py-3 md:px-5 md:py-5 lg:col-span-9">
            {breadcrumbTrail?.length ? (
              <Breadcrumbs
                items={breadcrumbTrail.map((crumb, index) => ({
                  label: crumb.label,
                  href: crumb.href,
                  current: index === breadcrumbTrail.length - 1,
                }))}
                className="mb-2"
              />
            ) : null}
            <div className="grid grid-cols-12 gap-x-6 gap-y-3">
              {/* Left Part */}
              <div className="col-span-12 sm:col-span-5 md:col-span-5 lg:col-span-5 xl:col-span-5 2xl:col-span-5">
                <SingleProductImageViewerTwo
                  productDetails={productDetails.result}
                  variantOptions={variantOptions}
                  selectedVariant={selectedVariant}
                />
                {productDetails?.result?.video ? (
                  <div className="mt-2 hidden h-[300px] md:block">
                    <ReactPlayer
                      className="react-player"
                      url={productDetails?.result?.video}
                      width="100%"
                      height="100%"
                      controls
                    />
                  </div>
                ) : null}
              </div>
              {/* Right Part */}
              <div className="col-span-12 sm:col-span-7 md:col-span-7 lg:col-span-7 xl:col-span-7 2xl:col-span-7">
                <ProductDetailsWithCartAndOtherIcons
                  productDetails={productDetails?.result}
                  accessToken={accessToken}
                  variantOptions={variantOptions}
                  selectedVariant={selectedVariant}
                  selectedVariantId={selectedVariantId}
                  onSelectVariant={selectVariant}
                />
                {productDetails?.result?.video ? (
                  <div className="xs:hidden mt-2 block h-[300px] w-full items-center justify-center md:hidden">
                    <ReactPlayer
                      className="react-player"
                      url={productDetails?.result?.video}
                      width="100%"
                      height="100%"
                      controls
                    />
                  </div>
                ) : null}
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
          <div className="col-span-3 hidden flex-col rounded-lg border-2 px-2 py-2 shadow-lg md:px-3 md:py-4 lg:flex">
            <div className="mb-2 flex gap-2 border-b-2 border-primary pb-1 pr-8">
              <h2 className="font-semibold md:text-lg lg:text-xl xl:text-2xl ">
                Related
              </h2>
              <h2 className="font-semibold text-[#8a1538] md:text-lg lg:text-xl xl:text-2xl">
                Products
              </h2>
            </div>
            {/* The product card beside this sets the row height; the list
                fills it and scrolls, rather than stopping at a fixed height
                and leaving the two columns uneven. Absolute positioning keeps
                a long list from stretching the row instead. */}
            <div className="relative min-h-[420px] flex-1">
              <div className="absolute inset-0">
                <Suspense
                  fallback={<div className="h-full rounded-lg bg-white/60" />}
                >
                  <VerticalProductListViewer
                    productList={relatedList}
                    loading={false}
                    accessToken={accessToken}
                    fillHeight
                  />
                </Suspense>
              </div>
            </div>
          </div>
        </div>
        {/* Bottom Part - Tabs */}
        <Suspense
          fallback={
            <div className="mt-4 min-h-[280px] rounded-lg border-2 p-4 shadow-lg" />
          }
        >
          {/* <ProductDescriptionTabs
            productDetails={productDetails}
            relatedProducts={relatedList}
            sameBrandProducts={sameBrandProducts}
          /> */}
          <ProductDescriptionsAccordion productDetails={productDetails} />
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
              productList={sameBrandProducts}
              loading={false}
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
              productList={relatedList}
              loading={false}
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
              productList={sameBrandProducts}
              loading={false}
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

export default SingleProductDetailsOverview;
