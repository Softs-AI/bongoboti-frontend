"use client";
import { useOfferPrice } from "@/hooks/useActiveOffers";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { discountPercentage } from "@/Components/utils/PriceCalculator";
import {
  SingleProductDetailsType,
  SingleProductOfList,
} from "@/Types/productTypes";
import Image from "next/image";
import {
  type PointerEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { PiArrowsOut, PiCaretLeft, PiCaretRight } from "react-icons/pi";
import ProductImageLightbox from "./ProductImageLightbox";

/* react-dom brings its own copy of the React types here, which TypeScript takes
   for different ones. */
const portal = createPortal as unknown as (
  node: ReactNode,
  container: Element,
) => ReactNode;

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
  const { finalPrice: discountPrice } = useOfferPrice(baseDiscountPrice);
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
  const count = thumbnailImages.length;
  const show = (index: number) =>
    setSelectedImage(thumbnailImages[(index + count) % count]);

  // A sideways swipe on the photo turns it; the tap that ends one must not
  // also open the full-screen viewer.
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  // A mouse over the photo brings that spot closer and follows the cursor.
  // Touch screens open the full-screen viewer instead.
  const zoomRef = useRef<HTMLSpanElement>(null);
  const [zoomed, setZoomed] = useState(false);
  // The large file is fetched only once somebody zooms.
  const [sharpImage, setSharpImage] = useState("");
  const followCursor = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || !zoomRef.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 100;
    const y = ((event.clientY - box.top) / box.height) * 100;
    zoomRef.current.style.transformOrigin = `${x}% ${y}%`;
    if (!zoomed) {
      setZoomed(true);
      setSharpImage(selectedImage || activeImage);
    }
  };

  return (
    <div className="flex w-full flex-col gap-3 lg:flex-row-reverse lg:gap-4">
      <div className="relative aspect-saree min-w-0 flex-1 overflow-hidden rounded-2xl bg-[#fbf4f5] max-lg:w-full max-lg:flex-none">
        <button
          type="button"
          onClick={() => {
            if (!swiped.current) setLightboxOpen(true);
            swiped.current = false;
          }}
          onPointerMove={followCursor}
          onPointerLeave={() => setZoomed(false)}
          onTouchStart={(event) => {
            const { clientX, clientY } = event.touches[0];
            touchStart.current = { x: clientX, y: clientY };
            swiped.current = false;
          }}
          onTouchEnd={(event) => {
            const start = touchStart.current;
            touchStart.current = null;
            if (!start || count < 2) return;
            const { clientX, clientY } = event.changedTouches[0];
            const dx = clientX - start.x;
            if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(clientY - start.y))
              return;
            swiped.current = true;
            show(currentIndex + (dx < 0 ? 1 : -1));
          }}
          className="group absolute inset-0 block h-full w-full cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#8a1538]"
          aria-label="Open photo viewer"
        >
          <span
            ref={zoomRef}
            className={`absolute inset-0 block transition-transform duration-300 ease-out motion-reduce:transition-none ${
              zoomed ? "scale-[2.2]" : ""
            }`}
          >
            <Image
              src={generateProductImage(selectedImage || activeImage)}
              alt={productDetails?.name || "Product image"}
              fill
              priority
              // Where the add-to-cart flight starts from — see handleAddToCart.
              data-product-main-image=""
              sizes="(max-width: 767px) 94vw, (max-width: 1023px) 46vw, 560px"
              className="object-cover"
            />
            {sharpImage && sharpImage === (selectedImage || activeImage) ? (
              <Image
                src={generateProductImage(sharpImage)}
                alt=""
                fill
                sizes="1400px"
                className="object-cover"
              />
            ) : null}
          </span>
        </button>

        <span
          aria-hidden
          className="pointer-events-none absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-xl text-[#5f0e27]"
        >
          <PiArrowsOut />
        </span>

        {count > 1 ? (
          <div className="absolute bottom-3 right-3 flex items-center rounded-full bg-white/90 text-[#5f0e27]">
            <button
              type="button"
              onClick={() => show(currentIndex - 1)}
              aria-label="Previous photo"
              className={arrowBtn}
            >
              <PiCaretLeft />
            </button>
            <span className="text-sm font-medium tabular-nums">
              {currentIndex + 1} / {count}
            </span>
            <button
              type="button"
              onClick={() => show(currentIndex + 1)}
              aria-label="Next photo"
              className={arrowBtn}
            >
              <PiCaretRight />
            </button>
          </div>
        ) : null}

        {percentOff > 0 ? (
          <span
            className={`seasonal-badge-wrap pointer-events-none absolute right-3 top-3 z-10 transition-opacity duration-300 ${zoomed ? "opacity-0" : ""}`}
          >
            <span className="seasonal-badge zari-seal relative">
              {percentOff}%<small>off</small>
            </span>
          </span>
        ) : null}
      </div>

      {count > 1 ? (
        // Beside the photo on a computer, where a long set scrolls within the
        // photo's height; a sideways row under it elsewhere.
        <div className="relative shrink-0 lg:w-[76px] xl:w-[88px]">
          <div className="flex gap-2.5 overflow-auto [scrollbar-width:none] lg:absolute lg:inset-0 lg:flex-col lg:gap-3 [&::-webkit-scrollbar]:hidden">
            {thumbnailImages.map((image: string, index: number) => (
              <button
                type="button"
                key={`${image}-${index}`}
                onClick={() => setSelectedImage(image)}
                className={`relative aspect-saree w-16 shrink-0 overflow-hidden rounded-lg border-2 border-solid p-0 transition-[border-color,opacity] duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#8a1538] lg:w-full ${
                  selectedImage === image
                    ? "border-[#c9973f]"
                    : "border-transparent opacity-70 hover:opacity-100"
                }`}
                aria-label={`View ${productDetails?.name} image ${index + 1}`}
                aria-current={selectedImage === image}
              >
                <Image
                  fill
                  src={generateProductImage(image)}
                  className="object-cover"
                  alt=""
                  sizes="88px"
                />
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {lightboxOpen
        ? // On the body: inside the sticky column it would sit under the page.
          portal(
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
            />,
            document.body,
          )
        : null}
    </div>
  );
};

export default SingleProductImageViewerTwo;

const arrowBtn =
  "flex h-10 w-10 items-center justify-center rounded-full text-lg transition-colors hover:text-[#8a1538] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#8a1538]";
