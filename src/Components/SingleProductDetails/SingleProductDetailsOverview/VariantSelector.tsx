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
    <div className="mb-3 mt-3 sm:mb-0">
      <div className="mb-1.5 flex items-baseline gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
          Variant
        </span>
        <span className="text-xs font-semibold text-gray-900">
          {variants.find((variant) => variant._id === selectedVariantId)
            ?.variantLabel || ""}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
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
              disabled={!variant.isAvailable}
              aria-pressed={isSelected}
              aria-label={`variant-${variant.variantLabel || variant.name}`}
              className={`relative flex w-full items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition-all duration-200 last:odd:col-span-2 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:last:odd:col-span-1 ${
                isSelected
                  ? "border-[#8a1538] bg-[#8a1538]/10 shadow-sm ring-1 ring-[#8a1538]/30"
                  : "border-gray-200 bg-white hover:border-[#8a1538]/50 hover:bg-[#8a1538]/5"
              }`}
            >
              {variant.mainImageUrl ? (
                <Image
                  src={generateProductImage(variant.mainImageUrl)}
                  alt={variant.name || "variant"}
                  height={32}
                  width={32}
                  className="h-8 w-8 shrink-0 rounded-lg object-cover"
                />
              ) : null}
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-xs font-semibold text-gray-900">
                  {variant.variantLabel || variant.name}
                </span>
                <span className="text-[11px] font-semibold text-[#8a1538]">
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
