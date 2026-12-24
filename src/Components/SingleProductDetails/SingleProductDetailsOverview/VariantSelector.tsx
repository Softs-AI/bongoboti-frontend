"use client";
import { useActiveOffers } from "@/hooks/useActiveOffers";
import { getFlatOfferUnitDiscount } from "@/utils/offerPricing";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { SingleProductOfList } from "@/Types/productTypes";
import Image from "next/image";
import { FaCheck } from "react-icons/fa";

interface Props {
  variants: SingleProductOfList[];
  selectedVariantId: string;
  onSelect: (variant: SingleProductOfList) => void;
}

const VariantSelector = ({ variants, selectedVariantId, onSelect }: Props) => {
  const { flatDiscount } = useActiveOffers();
  if (!variants?.length) return null;

  return (
    <div className="my-4">
      <div className="mb-2 flex items-baseline gap-2">
        <span className="text-sm text-[#80606a]">Variant</span>
        <span className="text-sm font-semibold text-[#2b1016]">
          {variants.find((variant) => variant._id === selectedVariantId)
            ?.variantLabel || ""}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 xl:grid-cols-3">
        {variants.map((variant) => {
          const isSelected = variant._id === selectedVariantId;
          const finalPrice =
            variant.discountPrice -
            getFlatOfferUnitDiscount(variant.discountPrice, flatDiscount);
          return (
            <button
              key={variant._id}
              type="button"
              onClick={() => onSelect(variant)}
              // A pre-order variant can still be ordered.
              disabled={!variant.isAvailable && !variant.isPreOrder}
              aria-pressed={isSelected}
              aria-label={`variant-${variant.variantLabel || variant.name}`}
              className={`relative flex w-full items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${
                isSelected
                  ? "border-[#8a1538] bg-[#fbf4f5]"
                  : "border-[#e6cfa3] bg-white hover:border-[#c9973f]"
              }`}
            >
              {variant.mainImageUrl ? (
                <Image
                  src={generateProductImage(variant.mainImageUrl)}
                  alt={variant.name || "variant"}
                  height={72}
                  width={48}
                  className="aspect-saree h-auto w-10 shrink-0 rounded-md object-cover"
                />
              ) : null}
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-semibold text-[#2b1016]">
                  {variant.variantLabel || variant.name}
                </span>
                <span className="text-[13px] font-medium text-[#8a1538]">
                  ৳{finalPrice}
                  {variant.price !== finalPrice ? (
                    <span className="ml-1 font-normal text-slate-400 line-through">
                      ৳{variant.price}
                    </span>
                  ) : null}
                </span>
              </span>
              {isSelected ? (
                <span className="absolute -right-1.5 -top-1.5 grid h-4 w-4 place-items-center rounded-full bg-[#8a1538] text-white shadow ring-2 ring-white">
                  <FaCheck className="text-[8px]" />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default VariantSelector;
