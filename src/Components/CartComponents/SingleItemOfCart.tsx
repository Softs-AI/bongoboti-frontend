import { SingleCartItem } from "@/Types/cartPageTypes";
import { useOfferPrice } from "@/hooks/useActiveOffers";
import { OfferTag } from "@/Components/ReusableComponents/OfferPrice/OfferPrice";
import Image from "next/image";
import { FiMinus, FiPlus, FiTrash2 } from "react-icons/fi";
import {
  maximumQuantityModal,
  minimumQuantityModal,
} from "../utils/commonModal";
import { generateProductImage } from "../utils/GenerateProductImage";

const MAX_QUANTITY = 5;

interface Props {
  product: SingleCartItem;
  handleSelectOrUnselectSingle: (product: SingleCartItem) => void;
  handleUpdateQuantity: (product: SingleCartItem, quantity: number) => void;
  selectedForCheckout: SingleCartItem[];
  handleDeleteFromCart: (id: string) => void;
  isLastItem: boolean;
}

export const SingleItemOfCartCard = ({
  product,
  handleSelectOrUnselectSingle,
  handleUpdateQuantity,
  selectedForCheckout,
  handleDeleteFromCart,
}: Props) => {
  const isSelected = selectedForCheckout.some(
    (item: SingleCartItem) => item.productId === product?.productId,
  );

  // Prices shown with the flat offer applied, as checkout will charge them.
  const { finalPrice, offerLabel } = useOfferPrice(product?.discountPrice);
  const hasDiscount = product?.price !== finalPrice;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - finalPrice) / product.price) * 100)
    : 0;

  const decrease = () => {
    if (product?.quantity > 1) {
      handleUpdateQuantity(product, product?.quantity - 1);
    } else {
      minimumQuantityModal();
    }
  };

  const increase = () => {
    if (product.quantity < MAX_QUANTITY) {
      handleUpdateQuantity(product, product?.quantity + 1);
    } else {
      maximumQuantityModal();
    }
  };

  return (
    <div
      className={`flex gap-3 rounded-2xl border p-3 transition-colors sm:gap-4 sm:p-4 ${
        isSelected
          ? "border-[#8a1538]/40 bg-[#8a1538]/[0.04]"
          : "border-gray-100 bg-white"
      }`}
    >
      <input
        type="checkbox"
        checked={isSelected}
        onChange={() => handleSelectOrUnselectSingle(product)}
        aria-label={`Select ${product?.name}`}
        className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#8a1538]"
      />

      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50 sm:h-24 sm:w-24">
        <Image
          height={100}
          width={100}
          src={generateProductImage(product.image)}
          alt={product?.name}
          className="h-full w-full object-contain"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 min-w-0 text-sm font-semibold text-gray-900">
            {product?.name}
          </h3>
          <button
            aria-label="Remove item"
            onClick={() => handleDeleteFromCart(product?._id)}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
          >
            <FiTrash2 />
          </button>
        </div>

        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-gray-900">
                ৳ {finalPrice}
              </span>
              {hasDiscount && (
                <span className="text-sm text-gray-500 line-through">
                  ৳ {product?.price}
                </span>
              )}
              <OfferTag label={offerLabel} />
            </div>
            {hasDiscount && (
              <span className="mt-1 inline-block rounded bg-green-50 px-1.5 py-0.5 text-[11px] font-semibold text-green-600">
                {discountPercent}% OFF
              </span>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center rounded-full border border-gray-200 bg-white">
              <button
                aria-label="Decrease quantity"
                onClick={decrease}
                className="grid h-8 w-8 place-items-center rounded-full text-gray-600 transition-colors hover:bg-gray-100 hover:text-[#8a1538]"
              >
                <FiMinus className="text-sm" />
              </button>
              <span className="w-8 text-center text-sm font-semibold">
                {product?.quantity}
              </span>
              <button
                aria-label="Increase quantity"
                onClick={increase}
                className="grid h-8 w-8 place-items-center rounded-full text-gray-600 transition-colors hover:bg-gray-100 hover:text-[#8a1538]"
              >
                <FiPlus className="text-sm" />
              </button>
            </div>

            <div className="text-right">
              <p className="text-[11px] text-gray-400">Subtotal</p>
              <p className="text-base font-bold text-gray-900">
                ৳ {finalPrice * product?.quantity}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// The cart now renders the same card at every breakpoint; kept as an alias so
// existing imports of the table row keep working.
export const SingleItemOfCartTable = SingleItemOfCartCard;
