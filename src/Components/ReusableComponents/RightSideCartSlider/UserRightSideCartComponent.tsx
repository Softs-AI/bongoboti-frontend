import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import {
  deleteModal,
  maximumQuantityModal,
  minimumQuantityModal,
  notLoggedInModal,
} from "@/Components/utils/commonModal";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleCartItem } from "@/Types/cartPageTypes";
import { gtmDataLayerDataPass } from "@/lib/gtm";
import { removeFromCart } from "@/services/cartServices";
import { addToCheckoutApi } from "@/services/checkoutServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateUserData } from "@/services/invalidateUserData";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CartEmptyState, CartFooter, CartItemCard } from "./CartSliderUI";

interface Props {
  setOpenCartSlider: (e: boolean) => void;
  accessToken: string;
}

const UserRightSideCartComponent = ({
  accessToken,
  setOpenCartSlider,
}: Props) => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { cartItems, userHeaderDetails }: ContextDataType =
    useContext(LocalDataContext);
  const [updatedCartItems, setUpdatedCartItems] = useState<SingleCartItem[]>();
  const [changedCount, setChangedCount] = useState<number>(0);

  const handleUpdateQuantity = (
    product: SingleCartItem,
    newQuantity: number,
  ) => {
    if (updatedCartItems) {
      const arr = updatedCartItems;
      const ind = arr.indexOf(product);
      arr[ind].quantity = newQuantity;
      setUpdatedCartItems(arr);
      setChangedCount(changedCount + 1);
    }
  };

  useEffect(() => {
    if (cartItems?.length) {
      setUpdatedCartItems(cartItems);
    }
  }, [cartItems]);

  useEffect(() => {
    let total = 0;
    if (updatedCartItems?.length) {
      updatedCartItems?.map(
        (single: SingleCartItem) =>
          (total += single.discountPrice * single.quantity),
      );
    }
    if (updatedCartItems?.length) {
      const data = {
        event: "view_cart",
        value: total,
        user_log_in_status: userHeaderDetails?.userDetails?.name
          ? "logged in"
          : "not logged in",
        user_id: userHeaderDetails?.userDetails?._id ?? "",
        user_name: userHeaderDetails?.userDetails?.name ?? "",
        user_phone_number: userHeaderDetails?.userDetails?.mobileNumber ?? "",
        user_email: userHeaderDetails?.userDetails?.email ?? "",
        user_zip: userHeaderDetails?.userDetails?.zipCode ?? "",
        user_district: userHeaderDetails?.userDetails?.district ?? "",
        items: updatedCartItems?.length
          ? updatedCartItems.map((single: SingleCartItem) => {
              return {
                item_id: single?.productId,
                item_name: single?.name,
                price: single?.discountPrice,
                item_brand: single?.brand,
                item_category: single?.productCategory,
                sku: single?.productId?.replace(/^[A-Z]+-/, ""),
              };
            })
          : null,
      };
      gtmDataLayerDataPass(data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updatedCartItems, changedCount]);

  const { api: AddToCheckoutApi } = addToCheckoutApi();

  const { mutateAsync: addToCheckoutMutateAsync, isLoading } = useMutation(
    AddToCheckoutApi,
    {
      onSuccess: () => {
        setOpenCartSlider(false);
        router.push(ROUTES.CHECKOUT);
      },
    },
  );

  const handleCheckout = () => {
    if (updatedCartItems) {
      const data = {
        products: updatedCartItems?.map((single: SingleCartItem) => {
          return {
            productDetails: single?.productId,
            quantity: single?.quantity,
          };
        }),
      };
      if (accessToken) {
        toast.promise(
          addToCheckoutMutateAsync(data),
          {
            success: "Product Added to checkout Successful",
            error: "Error Adding Product to checkout",
            loading: "Adding Product to checkout",
          },
          {
            id: "add-to-checkout-product",
          },
        );
      } else {
        notLoggedInModal(() => router.push(ROUTES.LOG_IN("")));
      }
    }
  };

  const { api: DeleteFromCartApi } = removeFromCart();

  const { mutateAsync: removeFromCartMutateAsync } = useMutation(
    DeleteFromCartApi,
    {
      onSuccess: () => {
        invalidateUserData(queryClient);
      },
    },
  );

  const handleDeleteFromCart = (id: string) => {
    if (accessToken) {
      deleteModal("Cart", () =>
        toast.promise(
          removeFromCartMutateAsync(id),
          {
            success: "Product removed from cart Successful",
            error: "Error removing Product from cart",
            loading: "Removing Product from cart",
          },
          {
            id: "remove-from-checkout",
          },
        ),
      );
    } else {
      notLoggedInModal(() => router.push(ROUTES.LOG_IN("")));
    }
  };

  const handleClose = () => setOpenCartSlider(false);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 divide-y divide-[#f3e4e8] overflow-y-auto px-5 py-1">
        {updatedCartItems?.length ? (
          updatedCartItems.map((single: SingleCartItem) => (
            <CartItemCard
              key={single.productId}
              name={single.name}
              imageSrc={generateProductImage(single.image)}
              price={single.discountPrice}
              originalPrice={single.price}
              quantity={single.quantity}
              onDecrease={() => {
                if (single.quantity > 1) {
                  handleUpdateQuantity(single, single.quantity - 1);
                } else {
                  minimumQuantityModal();
                }
              }}
              onIncrease={() => {
                if (single.quantity < 5) {
                  handleUpdateQuantity(single, single.quantity + 1);
                } else {
                  maximumQuantityModal();
                }
              }}
              onRemove={() => handleDeleteFromCart(single._id)}
            />
          ))
        ) : (
          <CartEmptyState onContinue={handleClose} />
        )}
      </div>

      {updatedCartItems && updatedCartItems.length > 0 && (
        <CartFooter
          items={updatedCartItems}
          onCheckout={handleCheckout}
          onContinue={handleClose}
          isLoading={isLoading}
          disabled={cartItems?.length === 0}
        />
      )}
    </div>
  );
};

export default UserRightSideCartComponent;
