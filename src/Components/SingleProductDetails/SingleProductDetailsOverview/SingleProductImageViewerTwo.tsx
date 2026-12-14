"use client";
import { useOfferPrice } from "@/hooks/useActiveOffers";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { discountPercentage } from "@/Components/utils/PriceCalculator";
import {
  SingleProductDetailsType,
  SingleProductOfList,
} from "@/Types/productTypes";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { FiMaximize2 } from "react-icons/fi";
import ProductImageLightbox from "./ProductImageLightbox";
import { OfferTag } from "@/Components/ReusableComponents/OfferPrice/OfferPrice";

interface Props {
  productDetails: SingleProductDetailsType;
  variantOptions?: SingleProductOfList[];
  selectedVariant?: SingleProductOfList;
}

const SingleProductImageViewerTwo = ({
  productDetails,
  variantOptions = [],
  selectedVariant,
}: Props) => {
  const { mainImageUrl, images = [] } = productDetails;

  // Price badge follows the selected variant, matching the price shown in the
  // cart panel.
  const price = selectedVariant?.price ?? productDetails.price;
  // Includes any running flat offer, like the percentage on product cards.
  const baseDiscountPrice =
    selectedVariant?.discountPrice ?? productDetails.discountPrice;
  const { finalPrice: discountPrice, offerLabel } =
    useOfferPrice(baseDiscountPrice);
  const isAvailable =
    selectedVariant?.isAvailable ?? productDetails.isAvailable;
  const isPreOrder = Boolean(
    selectedVariant?.isPreOrder ?? productDetails.isPreOrder,
  );
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activeImage = selectedVariant?.mainImageUrl || mainImageUrl;

  const [selectedImage, setSelectedImage] = useState<string>(
    activeImage || images?.[0] || "",
  );

  // Every variant image sits alongside the base gallery so the whole range
  // stays browsable regardless of which variant is active.
  const thumbnailImages = useMemo(
    () =>
      Array.from(
        new Set(
          [
            mainImageUrl,
            ...images,
            ...variantOptions.map((variant) => variant.mainImageUrl),
          ].filter(Boolean),
        ),
      ),
    [mainImageUrl, images, variantOptions],
  );

  useEffect(() => {
    setSelectedImage(activeImage || images?.[0] || "");
  }, [images, activeImage]);

  const percentOff = discountPercentage(price, discountPrice);
  const currentIndex = Math.max(0, thumbnailImages.indexOf(selectedImage));

  return (
    <div className="grid w-full grid-cols-12 gap-2 md:gap-0">
      <div className="relative col-span-10 flex aspect-square w-full items-center justify-center rounded-2xl bg-[#F4F4F4] sm:col-span-12 md:col-span-12">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="group relative h-full w-full cursor-zoom-in p-1.5"
          aria-label="Open photo viewer"
        >
          {/* Inner radius = outer 16px − 6px padding, so the curves run parallel. */}
          <span className="relative block h-full w-full overflow-hidden rounded-[10px]">
            <Image
              src={generateProductImage(selectedImage || activeImage)}
              alt={productDetails?.name || "Product image"}
              fill
              priority
              // Where the add-to-cart flight starts from — see handleAddToCart.
              data-product-main-image=""
              sizes="(max-width: 640px) 92vw, (max-width: 1024px) 40vw, 33vw"
              className="object-contain transition-transform duration-300 ease-out group-hover:scale-110"
            />
          </span>
        </button>

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="absolute bottom-2 left-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-gray-600 shadow-sm ring-1 ring-black/5 transition hover:text-[#6b1030]"
          aria-label="View full screen"
          title="View full screen"
        >
          <FiMaximize2 />
        </button>

        {offerLabel ? (
          <span className="pointer-events-none absolute left-2.5 top-2.5 z-10 flex max-w-[60%] md:left-3 md:top-3">
            <OfferTag
              label={offerLabel}
              size="md"
              className="max-w-full truncate shadow-sm"
            />
          </span>
        ) : null}

        {percentOff > 0 ? (
          <span className="seasonal-badge-wrap pointer-events-none absolute right-2.5 top-2.5 z-10 md:right-3 md:top-3">
            <span className="seasonal-badge relative flex items-baseline gap-0.5 rounded-full bg-gradient-to-br from-red-500 to-rose-600 px-2.5 py-1 font-bold leading-none text-white shadow-[0_4px_12px_rgba(225,29,72,0.35)] ring-2 ring-white">
              <span className="text-sm md:text-base">{percentOff}%</span>
              <span className="text-[10px] font-semibold uppercase tracking-wide opacity-90 md:text-[11px]">
                off
              </span>
            </span>
          </span>
        ) : null}
      </div>

      <div className="col-span-2 flex max-h-[320px] flex-col gap-2 overflow-auto [scrollbar-width:none] sm:col-span-12 md:col-span-12 md:mt-4 md:flex-row md:items-center md:gap-4">
        {thumbnailImages.map((image: string, index: number) => (
          <button
            type="button"
            key={`${image}-${index}`}
            onClick={() => setSelectedImage(image)}
            className="shrink-0 rounded-lg"
            aria-label={`View ${productDetails?.name} image ${index + 1}`}
            aria-current={selectedImage === image}
          >
            <Image
              height={100}
              width={100}
              src={generateProductImage(image)}
              className="h-[60px] w-[60px] rounded-lg object-cover 2xl:h-[80px] 2xl:w-[80px]"
              alt={`${productDetails?.name} thumbnail ${index + 1}`}
              sizes="80px"
              style={{
                border: selectedImage === image ? "2px solid #8a1538" : "",
              }}
            />
          </button>
        ))}
      </div>

      {lightboxOpen ? (
        <ProductImageLightbox
          images={
            thumbnailImages.length
              ? thumbnailImages
              : [selectedImage || activeImage]
          }
          startIndex={currentIndex}
          name={selectedVariant?.name || productDetails?.name || ""}
          price={price}
          discountPrice={baseDiscountPrice}
          canOrder={Boolean(isAvailable || isPreOrder)}
          isPreOrder={isPreOrder}
          onClose={() => setLightboxOpen(false)}
        />
      ) : null}
    </div>
  );
};

export default SingleProductImageViewerTwo;
