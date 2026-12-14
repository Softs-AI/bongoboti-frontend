import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ROUTES } from "@/Routes";
import { SingleProductDetailsType } from "@/Types/productTypes";
import Image from "next/image";
import Link from "next/link";
import { FaShieldAlt, FaTruck, FaUndo } from "react-icons/fa";

export interface PricingSectionProps {
  productDetails: SingleProductDetailsType;
  onCtaClick: () => void;
}

const trustBadges = [
  { icon: FaTruck, label: "Cash on Delivery" },
  { icon: FaShieldAlt, label: "100% Authentic" },
  { icon: FaUndo, label: "Returns on Defects", href: ROUTES.RETURN_AND_REFUND },
];

/**
 * Standalone pricing showcase that sits directly above the checkout
 * form. Kept visually distinct from the hero price so the page has a
 * clear "ready to decide" moment right before the order form.
 */
const PricingSection = ({ productDetails, onCtaClick }: PricingSectionProps) => {
  if (!productDetails) return null;

  const hasDiscount = productDetails.price !== productDetails.discountPrice;
  const discountPercent = hasDiscount
    ? Math.round(
        ((productDetails.price - productDetails.discountPrice) /
          productDetails.price) *
          100,
      )
    : 0;

  return (
    <section
      aria-labelledby="pricing-heading"
      className="bg-[#faf1f3] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] bg-white shadow-[0_30px_60px_-30px_rgba(113, 38, 56,0.35)]">
          <div className="flex flex-col items-center gap-6 p-8 text-center sm:p-10">
            {productDetails.mainImageUrl && (
              <Image
                src={generateProductImage(productDetails.mainImageUrl)}
                alt={productDetails.name}
                width={96}
                height={96}
                className="h-24 w-24 rounded-2xl border border-[#ecdfe2] object-cover"
              />
            )}

            <div>
              <h2
                id="pricing-heading"
                className="font-serif text-2xl text-[#241b1d] sm:text-3xl"
              >
                {productDetails.name}
              </h2>

              <div className="mt-4 flex items-baseline justify-center gap-3">
                <span className="font-serif text-4xl text-[#241b1d]">
                  ৳{productDetails.discountPrice}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-lg text-[#a06272] line-through">
                      ৳{productDetails.price}
                    </span>
                    <span className="rounded-full bg-[#f2dee3] px-3 py-1 text-xs font-semibold text-[#941031]">
                      Save {discountPercent}%
                    </span>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onCtaClick}
              disabled={productDetails.isAvailable === false}
              className="w-full max-w-xs rounded-full bg-[#241b1d] px-8 py-4 text-sm font-semibold tracking-wide text-white shadow-[0_20px_40px_-15px_rgba(36, 27, 29,0.5)] transition-all hover:-translate-y-0.5 hover:bg-[#40272d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#241b1d] disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-[#a06272] disabled:shadow-none"
            >
              {productDetails.isAvailable === false
                ? "Currently Unavailable"
                : "Proceed to Checkout"}
            </button>

            <ul className="grid w-full grid-cols-3 gap-3 border-t border-[#ecdfe2] pt-6">
              {trustBadges.map(({ icon: Icon, label, href }) => {
                const content = (
                  <>
                    <Icon className="h-5 w-5 text-[#941031]" aria-hidden="true" />
                    <span className="mt-2 text-xs font-medium text-[#5a3f46]">
                      {label}
                    </span>
                  </>
                );
                return (
                  <li key={label} className="flex flex-col items-center">
                    {href ? (
                      <Link href={href} className="flex flex-col items-center">
                        {content}
                      </Link>
                    ) : (
                      content
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
