import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { useOfferPrice } from "@/hooks/useActiveOffers";
import { OfferTag } from "@/Components/ReusableComponents/OfferPrice/OfferPrice";
import { CartQuantityPicker } from "@/Components/ReusableComponents/RightSideCartSlider/CartSliderUI";
import {
  maximumQuantityModal,
  minimumQuantityModal,
} from "@/Components/utils/commonModal";
import { LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleLocalCartItem } from "@/Types/localCartTypes";
import { Check, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useContext, useEffect, useState } from "react";

interface Props {
  product: SingleLocalCartItem;
  handleSelectOrUnselectSingle: (product: SingleLocalCartItem) => void;
  selectedForCheckout: SingleLocalCartItem[];
  handleDeleteFromCart: (id: string) => void;
  isLastItem: boolean;
}

const CartCheckbox = ({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) => (
  <button
    type="button"
    role="checkbox"
    aria-checked={checked}
    aria-label={label}
    onClick={onChange}
    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all ${
      checked
        ? "border-[#8a1538] bg-[#8a1538] text-white"
        : "border-gray-300 bg-white hover:border-[#8a1538]/50"
    }`}
  >
    {checked && <Check className="h-3 w-3 stroke-[3]" />}
  </button>
);

export const NoUserCartItem = ({
  product,
  handleSelectOrUnselectSingle,
  selectedForCheckout,
  handleDeleteFromCart,
}: Props) => {
  const { handleUpdateSingleCartItem } = useContext(LocalDataContext);
  const isSelected = selectedForCheckout.some(
    (item: SingleLocalCartItem) => item.id === product.id,
  );
  const [quantity, setQuantity] = useState(product.quantity ?? 0);

  useEffect(() => {
    setQuantity(product.quantity ?? 0);
  }, [product.quantity]);

  // Prices shown with the flat offer applied, as checkout will charge them.
  const { finalPrice, offerLabel } = useOfferPrice(product.discountPrice);
  const hasDiscount = product.price !== finalPrice;

  return (
    <article
      className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-300 hover:shadow-md ${
        isSelected
          ? "border-[#8a1538]/40 ring-1 ring-[#8a1538]/20"
          : "border-gray-100"
      }`}
    >
      <div className="flex gap-3 p-3 sm:gap-4 sm:p-4">
        <div className="flex flex-col items-center gap-2 pt-1">
          <CartCheckbox
            checked={isSelected}
            onChange={() => handleSelectOrUnselectSingle(product)}
            label={`Select ${product.name}`}
          />
        </div>

        <Link
          href={product.slug ? ROUTES.PRODUCTS.VIEW(product.slug) : "#"}
          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#fcf5f7] ring-1 ring-[#8a1538]/10 sm:h-24 sm:w-24"
        >
          <Image
            height={96}
            width={96}
            src={generateProductImage(product.mainImageUrl)}
            alt={product.name}
            className="h-full w-full object-contain p-2 transition-transform hover:scale-105"
          />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <Link
                href={
                  product.slug ? ROUTES.PRODUCTS.VIEW(product.slug) : "#"
                }
              >
                <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-gray-900 transition-colors hover:text-[#8a1538]">
                  {product.name}
                </h3>
              </Link>
              {product.brand && (
                <p className="mt-0.5 text-xs text-gray-400">{product.brand}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => handleDeleteFromCart(product.id)}
              aria-label="Remove item"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-400 transition-all hover:bg-red-50 hover:text-red-500"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-base font-bold tabular-nums text-[#8a1538] sm:text-lg">
                ৳{finalPrice} <OfferTag label={offerLabel} />
              </p>
              {hasDiscount && (
                <p className="text-xs text-gray-400 line-through">
                  ৳{product.price}
                </p>
              )}
            </div>

            <CartQuantityPicker
              quantity={quantity}
              onDecrease={() => {
                if (quantity > 1) {
                  handleUpdateSingleCartItem(product.id, quantity - 1);
                  setQuantity(quantity - 1);
                } else {
                  minimumQuantityModal();
                }
              }}
              onIncrease={() => {
                if (quantity < 5) {
                  handleUpdateSingleCartItem(product.id, quantity + 1);
                  setQuantity(quantity + 1);
                } else {
                  maximumQuantityModal();
                }
              }}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-gray-50 bg-[#fcf5f7]/40 px-4 py-2 sm:px-5">
        <span className="text-xs text-gray-500">Line total</span>
        <span className="text-sm font-bold tabular-nums text-gray-900">
          ৳{finalPrice * quantity}
        </span>
      </div>
    </article>
  );
};

/** @deprecated Use NoUserCartItem — kept for import compatibility */
export const SingleItemOfCartTable = NoUserCartItem;

/** @deprecated Use NoUserCartItem — kept for import compatibility */
export const SingleItemOfCartCard = NoUserCartItem;
