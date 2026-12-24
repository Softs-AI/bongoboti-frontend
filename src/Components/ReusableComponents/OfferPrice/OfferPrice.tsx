"use client";
import { useOfferPrice } from "@/hooks/useActiveOffers";
import { FlatOfferCountdownChip } from "./OfferCountdown";

const TAG_SIZES = {
  sm: "text-[10px]",
  md: "text-[11px] md:text-xs",
  lg: "text-xs md:text-sm",
};

/**
 * Badge naming the running flat offer, e.g. "11.11". Styled in globals.css
 * (.flat-offer-badge).
 */
export const OfferTag = ({
  label,
  size = "sm",
  className = "",
}: {
  label: string;
  size?: keyof typeof TAG_SIZES;
  className?: string;
}) =>
  label ? (
    <span className={`flat-offer-badge ${TAG_SIZES[size]} ${className}`}>
      <span className="zari-text">{label}</span>
    </span>
  ) : null;

/** Product-page price: final price with the struck sale / regular prices,
 *  then the saving and the offer countdown on one line. */
const DetailPriceBlock = ({
  className,
  finalPrice,
  salePrice,
  regularPrice,
  save,
  showCountdown,
  tagLabel = "",
}: {
  tagLabel?: string;
  className: string;
  finalPrice: number;
  salePrice: number | null;
  regularPrice: number | null;
  save: number;
  showCountdown: boolean;
}) => (
  <div className="min-w-0 space-y-3">
    <div className="flex flex-wrap items-end gap-x-2.5 gap-y-1">
      <span className={`${className} leading-none`}>
        <span className="mr-0.5 align-top text-[0.6em] font-semibold text-[#8a1538]">
          ৳
        </span>
        {finalPrice}
      </span>
      {salePrice || regularPrice ? (
        <span className="flex items-baseline gap-2 pb-0.5 leading-none">
          {salePrice ? (
            <s
              className="text-[15px] font-medium text-slate-500 decoration-rose-400/80 decoration-[1.5px] md:text-lg"
              title="Sale price"
            >
              ৳{salePrice}
            </s>
          ) : null}
          {regularPrice ? (
            <s
              className="text-[13px] text-slate-400 decoration-slate-400/80 md:text-base"
              title="Regular price"
            >
              ৳{regularPrice}
            </s>
          ) : null}
        </span>
      ) : null}
      {tagLabel ? (
        <OfferTag
          label={tagLabel}
          size="md"
          className="mb-0.5 self-end max-md:!text-[10px]"
        />
      ) : null}
    </div>
    {save > 0 || showCountdown ? (
      <div className="flex flex-wrap items-center gap-2 empty:hidden">
        {save > 0 ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#f8e9ed] px-3 py-1 text-[13px] font-medium text-[#8a1538]">
            You save <span className="font-bold">৳{save}</span>
          </span>
        ) : null}
        {showCountdown ? <FlatOfferCountdownChip short={save > 0} /> : null}
      </div>
    ) : null}
  </div>
);

/** Just the amount to pay now, for running text and tables. */
export const OfferAmount = ({ discountPrice }: { discountPrice: number }) => (
  <>৳{useOfferPrice(discountPrice).finalPrice}</>
);

/**
 * A product's price. With a flat offer running it shows all three prices:
 * the final price, then the sale (discount) price and the regular price
 * struck through. Without one it's the usual sale price + struck regular.
 *
 * - "card": compact, for product cards and side lists.
 * - "detail": labelled prices and the total saving, for product pages.
 */
const OfferPrice = ({
  price,
  discountPrice,
  variant = "card",
  className = "",
  strikeClassName = "text-xs text-slate-500 line-through md:text-sm",
  showTag = false,
  showCountdown = true,
}: {
  price: number;
  discountPrice: number;
  variant?: "card" | "detail";
  /** Classes for the main (final) price. */
  className?: string;
  /** Classes for the struck regular price when no offer is running. */
  strikeClassName?: string;
  /** Show the offer badge beside the price (card variant). */
  showTag?: boolean;
  /** Product page: the offer countdown chip under the price. Turn off to place it yourself. */
  showCountdown?: boolean;
}) => {
  const { finalPrice, offerLabel, unitOff } = useOfferPrice(discountPrice);
  const hasProductDiscount = Number(price) > Number(discountPrice);

  if (!unitOff) {
    const plainPrice = (
      <span className={className}>
        ৳ {discountPrice}{" "}
        {hasProductDiscount ? (
          <span className={strikeClassName}>৳{price}</span>
        ) : (
          ""
        )}
      </span>
    );
    if (variant !== "detail") return plainPrice;
    // Product page without a flat offer: sale + regular price, and the
    // countdown to an upcoming offer if one is scheduled.
    return (
      <DetailPriceBlock
        className={className}
        finalPrice={Number(discountPrice)}
        salePrice={null}
        regularPrice={hasProductDiscount ? Number(price) : null}
        save={hasProductDiscount ? Number(price) - Number(discountPrice) : 0}
        showCountdown={showCountdown}
      />
    );
  }

  if (variant === "detail") {
    const totalSave = Math.max(0, Number(price) - finalPrice);
    const showSalePrice =
      Number(discountPrice) > finalPrice &&
      Number(discountPrice) < Number(price);
    return (
      <DetailPriceBlock
        className={className}
        finalPrice={finalPrice}
        salePrice={showSalePrice ? Number(discountPrice) : null}
        regularPrice={Number(price) > finalPrice ? Number(price) : null}
        save={totalSave}
        showCountdown={showCountdown}
        tagLabel={offerLabel}
      />
    );
  }

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
        <span className={className}>৳ {finalPrice}</span>
        {showTag && <OfferTag label={offerLabel} />}
      </div>
      <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] leading-tight md:text-xs">
        {hasProductDiscount && (
          <s className="text-slate-400" title="Regular price">
            ৳{price}
          </s>
        )}
        <s className="font-medium text-slate-500" title="Sale price">
          ৳{discountPrice}
        </s>
      </div>
    </div>
  );
};

export default OfferPrice;
