import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import {
  deleteModal,
  maximumQuantityModal,
  minimumQuantityModal,
} from "@/Components/utils/commonModal";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleLocalCartItem } from "@/Types/localCartTypes";
import { gtmDataLayerDataPass } from "@/lib/gtm";
import { useRouter } from "next/navigation";
import { useContext, useEffect } from "react";
import toast from "react-hot-toast";
import {
  CartEmptyState,
  CartFooter,
  CartItemCard,
} from "./CartSliderUI";

interface Props {
  setOpenCartSlider: (e: boolean) => void;
}

const NoUserRightSideCartComponent = ({ setOpenCartSlider }: Props) => {
  const router = useRouter();
  const {
    localCartItems,
    handleAddToLocalCheckout,
    handleUpdateSingleCartItem,
    handleDeleteItemFromLocalCart,
  }: ContextDataType = useContext(LocalDataContext);

  useEffect(() => {
    let total = 0;
    if (localCartItems?.length) {
      localCartItems.map(
        (single: SingleLocalCartItem) =>
          (total += single.discountPrice * single.quantity),
      );
    }
    if (localCartItems?.length) {
      const data = {
        event: "view_cart",
        value: total,
        user_id: "",
        user_name: "",
        user_phone_number: "",
        user_email: "",
        user_zip: "",
        user_district: "",
        user_log_in_status: "not logged in",
        items: localCartItems
          ? localCartItems.map((single: SingleLocalCartItem) => {
              return {
                item_id: single?.id,
                item_name: single?.name,
                price: single?.discountPrice,
                item_brand: single?.brand,
                item_category: single?.productCategory,
                slug: single?.slug,
                sku: single?.id?.replace(/^[A-Z]+-/, ""),
              };
            })
          : null,
      };
      gtmDataLayerDataPass(data);
    }
  }, [localCartItems]);

  const handleDeleteFromCart = (id: string) => {
    deleteModal("Cart", () => {
      handleDeleteItemFromLocalCart(id);
      toast.success("Removed from your cart");
    });
  };

  const handleCheckout = () => {
    handleAddToLocalCheckout(localCartItems);
    toast.success("Added for checkout");
    setOpenCartSlider(false);
    router.push(ROUTES.CHECKOUT);
  };

  const handleClose = () => setOpenCartSlider(false);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 divide-y divide-[#f3e4e8] overflow-y-auto px-5 py-1">
        {localCartItems?.length > 0 ? (
          localCartItems.map((single: SingleLocalCartItem) => (
            <CartItemCard
              key={single.id}
              name={single.name}
              imageSrc={generateProductImage(single.mainImageUrl)}
              price={single.discountPrice}
              originalPrice={single.price}
              quantity={single.quantity}
              onDecrease={() => {
                if (single.quantity > 1) {
                  handleUpdateSingleCartItem(single.id, single.quantity - 1);
                } else {
                  minimumQuantityModal();
                }
              }}
              onIncrease={() => {
                if (single.quantity < 5) {
                  handleUpdateSingleCartItem(single.id, single.quantity + 1);
                } else {
                  maximumQuantityModal();
                }
              }}
              onRemove={() => handleDeleteFromCart(single.id)}
            />
          ))
        ) : (
          <CartEmptyState onContinue={handleClose} />
        )}
      </div>

      {localCartItems?.length > 0 && (
        <CartFooter
          items={localCartItems}
          onCheckout={handleCheckout}
          onContinue={handleClose}
          disabled={localCartItems.length === 0}
        />
      )}
    </div>
  );
};

export default NoUserRightSideCartComponent;
