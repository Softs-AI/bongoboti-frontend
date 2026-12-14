import { LandingPageProductDetails } from "@/Types/landingPageProductType";
import { FaStar } from "react-icons/fa";
import MediaRenderer from "./MediaRenderer";

export interface HeroSectionProps {
  productDetails: LandingPageProductDetails;
  onCtaClick: () => void;
}

/**
 * Above-the-fold hero. Every value is optional-guarded so the layout
 * degrades gracefully for products missing punchLine, rating, brand,
 * or stock data instead of rendering empty chrome.
 */
const HeroSection = ({ productDetails, onCtaClick }: HeroSectionProps) => {
  const product = productDetails?.productDetails;
  const price = product?.price;
  const discountPrice = product?.discountPrice;
  const hasDiscount = Boolean(price) && price !== discountPrice;
  const discountPercent = hasDiscount
    ? Math.round(((price - discountPrice) / price) * 100)
    : 0;

  const isAvailable = product?.isAvailable !== false;
  const showLowStock =
    isAvailable &&
    typeof product?.availableQuantity === "number" &&
    product.availableQuantity > 0 &&
    product.availableQuantity <= 15;

  return (
    <section className="relative overflow-hidden bg-[radial-gradient(circle_at_top,_#faf1f3,_#FFFFFF_65%)]">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-24">
        <div className="order-1 lg:order-2">
          <MediaRenderer
            youtubeUrl={productDetails?.youtubeUrl}
            videoUrl={productDetails?.video}
            imageUrl={productDetails?.imageUrl}
            alt={productDetails?.title || product?.name}
            priority
            className="mx-auto max-w-md lg:max-w-none"
          />
        </div>

        <div className="order-2 text-center lg:order-1 lg:text-left">
          {product?.brand && (
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#79515b]">
              {product.brand}
            </p>
          )}

          <h1 className="mt-3 font-serif text-4xl leading-[1.15] tracking-tight text-[#241b1d] sm:text-5xl lg:text-[3.25rem]">
            {productDetails?.title}
          </h1>

          {productDetails?.punchLine && (
            <div
              className="mt-5 text-lg leading-relaxed text-[#5a3f46]"
              dangerouslySetInnerHTML={{ __html: productDetails.punchLine }}
            />
          )}

          {typeof product?.rating === "number" && product.rating > 0 && (
            <div className="mt-5 flex items-center justify-center gap-2 lg:justify-start">
              <div
                className="flex items-center gap-0.5 text-[#b5143c]"
                role="img"
                aria-label={`Rated ${product.rating} out of 5`}
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <FaStar
                    key={i}
                    className="h-4 w-4"
                    aria-hidden="true"
                    style={{
                      opacity: i < Math.round(product.rating) ? 1 : 0.25,
                    }}
                  />
                ))}
              </div>
              {product.reviewCount > 0 && (
                <span className="text-sm text-[#8A8078]">
                  {product.rating.toFixed(1)} ({product.reviewCount}{" "}
                  {product.reviewCount === 1 ? "review" : "reviews"})
                </span>
              )}
            </div>
          )}

          {typeof discountPrice === "number" && (
            <div className="mt-7 flex flex-col items-center gap-2 lg:items-start">
              <div className="flex items-baseline justify-center gap-3 lg:justify-start">
                <span className="font-serif text-3xl text-[#241b1d] sm:text-4xl">
                  ৳{discountPrice}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-lg text-[#a06272] line-through">
                      ৳{price}
                    </span>
                    <span className="rounded-full bg-[#f2dee3] px-3 py-1 text-xs font-semibold text-[#941031]">
                      Save {discountPercent}%
                    </span>
                  </>
                )}
              </div>
              {productDetails?.priceLine && (
                <p className="text-sm text-[#79515b]">
                  {productDetails.priceLine}
                </p>
              )}
              {showLowStock && (
                <p className="text-sm font-medium text-[#941031]">
                  Only {product.availableQuantity} left in stock
                </p>
              )}
            </div>
          )}

          <div className="mt-8 flex justify-center lg:justify-start">
            <button
              type="button"
              onClick={onCtaClick}
              disabled={!isAvailable}
              className="inline-flex items-center justify-center rounded-full bg-[#241b1d] px-9 py-4 text-sm font-semibold tracking-wide text-white shadow-[0_20px_40px_-15px_rgba(36, 27, 29,0.5)] transition-all hover:-translate-y-0.5 hover:bg-[#40272d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#241b1d] disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-[#a06272] disabled:shadow-none"
            >
              {isAvailable
                ? `Shop Now — ৳${discountPrice}`
                : "Currently Unavailable"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
