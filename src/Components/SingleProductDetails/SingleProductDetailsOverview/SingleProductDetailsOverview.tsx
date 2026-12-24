"use client";
import Breadcrumbs from "@/Components/ReusableComponents/Breadcrumbs/Breadcrumbs";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { SingleProductResponse } from "@/Types/productTypes";
import { gtmDataLayerDataPass } from "@/lib/gtm";
import dynamic from "next/dynamic";
import { Suspense, useContext, useEffect } from "react";
import ReactPlayer from "react-player";
import ProductDescriptionsAccordion from "./ProductDescriptionsAccordion";
import ProductDetailsWithCartAndOtherIcons from "./ProductDetailsWithCartAndOtherIcons";
import SingleProductImageViewerTwo from "./SingleProductImageViewerTwo";
import { useProductVariants } from "./useProductVariants";

const LinkedProductPart = dynamic(() => import("./LinkedProductPart"));
interface Props {
  /** Home → category → product, built on the server alongside the
   * BreadcrumbList schema so both describe the same hierarchy. */
  breadcrumbTrail?: { label: string; href: string }[];
  productId: string;
  accessToken: string;
  productDetails: SingleProductResponse;
}
const SingleProductDetailsOverview = ({
  breadcrumbTrail,
  accessToken,
  productDetails,
}: Props) => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const { userHeaderDetails }: ContextDataType = useContext(LocalDataContext);

  // Shared between the image viewer and the cart panel.
  const { variantOptions, selectedVariant, selectedVariantId, selectVariant } =
    useProductVariants(productDetails?.result);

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

  const product = productDetails?.result;

  return (
    <>
      {/* One photo beside a white card, on a blush ground from edge to edge. */}
      <div className="-mx-4 -mt-2 bg-[linear-gradient(#f8e9ed,#fbf4f5)] px-4 pb-8 pt-4 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10 lg:pb-14 lg:pt-6 xl:-mx-16 xl:px-16">
        {/* Very wide screens enlarge this part, so it fills the page in proportion. */}
        <div className="min-[2400px]:[zoom:1.3] min-[3000px]:[zoom:1.6] min-[3600px]:[zoom:1.9]">
          {breadcrumbTrail?.length ? (
            <Breadcrumbs
              items={breadcrumbTrail.map((crumb, index) => ({
                label: crumb.label,
                href: crumb.href,
                current: index === breadcrumbTrail.length - 1,
              }))}
              className="mb-3 md:mb-5"
            />
          ) : null}

          <div className="grid gap-x-8 gap-y-6 md:grid-cols-2 xl:gap-x-10 min-[1600px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="min-w-0">
              {/* Stays in view while the longer column beside it scrolls. */}
              <div className="md:sticky md:top-24">
                <SingleProductImageViewerTwo
                  productDetails={product}
                  variantOptions={variantOptions}
                  selectedVariant={selectedVariant}
                />
              </div>
            </div>

            <div className="min-w-0 lg:rounded-3xl lg:bg-white lg:p-7 xl:p-10">
              <ProductDetailsWithCartAndOtherIcons
                productDetails={product}
                accessToken={accessToken}
                variantOptions={variantOptions}
                selectedVariant={selectedVariant}
                selectedVariantId={selectedVariantId}
                onSelectVariant={selectVariant}
              >
                <ProductDescriptionsAccordion productDetails={productDetails} />
              </ProductDetailsWithCartAndOtherIcons>
            </div>
          </div>
        </div>
      </div>

      {product?.video ? (
        <div className="mx-auto mt-10 aspect-video max-w-[960px] overflow-hidden rounded-2xl bg-[#2b1016] lg:mt-16">
          <ReactPlayer
            className="react-player"
            url={product.video}
            width="100%"
            height="100%"
            controls
          />
        </div>
      ) : null}

      {product?.linkedProduct?.slug ? (
        <div className="mt-10 lg:mt-16">
          <Suspense fallback={null}>
            <LinkedProductPart
              productDetails={product}
              accessToken={accessToken}
            />
          </Suspense>
        </div>
      ) : null}
    </>
  );
};

export default SingleProductDetailsOverview;
