"use client";
import { useOfferTotals } from "@/hooks/useActiveOffers";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleCartItem } from "@/Types/cartPageTypes";
import { gtmDataLayerDataPass } from "@/lib/gtm";
import { removeAllFromCart, removeFromCart } from "@/services/cartServices";
import { addToCheckoutApi } from "@/services/checkoutServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateUserData } from "@/services/invalidateUserData";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { FiTrash2 } from "react-icons/fi";
import { NoCartItemFound } from "../ReusableComponents/NoResultFound/NoResultFound";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import TitleViewer from "../ReusableComponents/TitleViewer/TitleViewer";
import { deleteModal, notLoggedInModal } from "../utils/commonModal";
import CartSummary from "./CartSummary";
import { SingleItemOfCartCard } from "./SingleItemOfCart";

interface Props {
  accessToken: string;
}

const CartPageOverview = ({ accessToken }: Props) => {
  const queryClient = useQueryClient();
  const router = useRouter();

  const [selectedForCheckout, setSelectedForCheckout] = useState<
    SingleCartItem[]
  >([]);

  const [totalQuantity, setTotalQuantity] = useState<number>(0);
  const [totalProductPrice, setTotalProductPrice] = useState<number>(0);
  const [totalDiscount, setTotalDiscount] = useState<number>(0);
  const [updatedCartItems, setUpdatedCartItems] = useState<SingleCartItem[]>();
  const [changedCount, setChangedCount] = useState<number>(0);
  const [updateTotalCount, setUpdateTotalCount] = useState<number>(0);
  const [isInitialLoad, setIsInitialLoad] = useState<boolean>(true);

  const {
    isCartLoading,
    cartItems,
    userHeaderDetails,
    shopSettings,
  }: ContextDataType = useContext(LocalDataContext);

  const handleSelectOrUnselectAll = (type: string) => {
    if (type === "select") {
      if (updatedCartItems?.length) {
        setSelectedForCheckout(updatedCartItems);
        setUpdateTotalCount(updateTotalCount + 1);
      }
    } else {
      setSelectedForCheckout([]);
    }
  };

  const handleSelectOrUnselectSingle = (product: SingleCartItem) => {
    const isExist = selectedForCheckout.some(
      (item: SingleCartItem) => item.productId === product.productId,
    );
    if (isExist) {
      setSelectedForCheckout(
        selectedForCheckout.filter(
          (singleItem: SingleCartItem) =>
            singleItem.productId !== product.productId,
        ),
      );
    } else {
      setSelectedForCheckout([...selectedForCheckout, product]);
    }
  };

  const handleUpdateSelectedItem = () => {
    const arr: SingleCartItem[] = [];
    selectedForCheckout.map((single: SingleCartItem) => {
      const item = updatedCartItems?.find(
        (sin: SingleCartItem) => sin.productId === single.productId,
      );
      if (item) {
        arr.push(item);
      }
    });
    setSelectedForCheckout(arr);
    setUpdateTotalCount(updateTotalCount + 1);
  };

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

  const { api: AddToCheckoutApi } = addToCheckoutApi();

  const { mutateAsync: addToCheckoutMutateAsync } = useMutation(
    AddToCheckoutApi,
    {
      onSuccess: () => {
        router.push(ROUTES.CHECKOUT);
      },
    },
  );

  const handleCheckout = () => {
    const data = {
      products: selectedForCheckout?.map((single: SingleCartItem) => {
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

  const { api: DeleteAllFromCartApi } = removeAllFromCart();

  const { mutateAsync: removeAllFromCartMutateAsync } = useMutation(
    DeleteAllFromCartApi,
    {
      onSuccess: () => {
        setUpdatedCartItems([]);
        invalidateUserData(queryClient);
      },
    },
  );

  const handleDeleteAllFromCart = () => {
    if (accessToken) {
      deleteModal("Cart", () =>
        toast.promise(
          removeAllFromCartMutateAsync(),
          {
            success: "Cart cleared Successful",
            error: "Error removing cart",
            loading: "Clearing cart",
          },
          {
            id: "remove-all-from-checkout",
          },
        ),
        true,
      );
    } else {
      notLoggedInModal(() => router.push(ROUTES.LOG_IN("")));
    }
  };

  useEffect(() => {
    if (cartItems?.length) {
      setUpdatedCartItems(cartItems);
    }
  }, [cartItems]);

  useEffect(() => {
    if (updatedCartItems) {
      if (isInitialLoad) {
        handleSelectOrUnselectAll("select");
        setIsInitialLoad(false);
      } else if (selectedForCheckout.length === updatedCartItems?.length) {
        handleSelectOrUnselectAll("select");
        setIsInitialLoad(false);
      } else {
        handleUpdateSelectedItem();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updatedCartItems, changedCount]);

  useEffect(() => {
    let quantity = 0;
    let price = 0;
    let discount = 0;
    selectedForCheckout?.map((singleItem: SingleCartItem) => {
      ((quantity += singleItem.quantity),
        (price += singleItem.price * singleItem.quantity));
      discount +=
        (singleItem.price - singleItem.discountPrice) * singleItem.quantity;
    });

    setTotalQuantity(quantity);
    setTotalProductPrice(price);
    setTotalDiscount(discount);
    if (selectedForCheckout?.length) {
      const data = {
        event: "view_cart",
        url: window.location.href,
        value: price - discount,
        user_log_in_status: userHeaderDetails?.userDetails?.name
          ? "logged in"
          : "not logged in",
        user_id: userHeaderDetails?.userDetails?._id ?? "",
        user_name: userHeaderDetails?.userDetails?.name ?? "",
        user_phone_number: userHeaderDetails?.userDetails?.mobileNumber ?? "",
        user_email: userHeaderDetails?.userDetails?.email ?? "",
        user_zip: userHeaderDetails?.userDetails?.zipCode ?? "",
        user_district: userHeaderDetails?.userDetails?.district ?? "",
        items: selectedForCheckout
          ? selectedForCheckout.map((single: SingleCartItem) => {
              return {
                item_id: single?.productId,
                item_name: single?.name,
                price: single?.discountPrice,
                item_brand: single?.brand,
                item_category: single?.productCategory,
                // slug: single?.slug,
                sku: single?.productId?.replace(/^[A-Z]+-/, ""),
              };
            })
          : null,
      };
      gtmDataLayerDataPass(data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedForCheckout, updateTotalCount]);

  const allSelected =
    !!updatedCartItems?.length &&
    selectedForCheckout?.length === updatedCartItems?.length;

  // Delivery zone isn't chosen yet, so only the discounts and thresholds matter.
  const offerTotals = useOfferTotals(selectedForCheckout ?? [], 0);

  if (isCartLoading) {
    return (
      <div className="mt-2">
        <TitleViewer titleTwo="Cart" titleOne="" seeAllButton={false} />
        <SpinnerLoader />
      </div>
    );
  }

  return (
    <div className="mt-2">
      <TitleViewer titleTwo="Cart" titleOne="" seeAllButton={false} />
      {updatedCartItems?.length ? (
        <div className="grid grid-cols-1 gap-5 pb-28 lg:grid-cols-3 lg:pb-0">
          {/* Items column */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-4">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-800">
                  <input
                    type="checkbox"
                    className="h-4 w-4 cursor-pointer accent-[#8a1538]"
                    checked={allSelected}
                    onChange={() =>
                      handleSelectOrUnselectAll(
                        allSelected ? "unselect" : "select",
                      )
                    }
                  />
                  {allSelected ? "Unselect All" : "Select All"}
                  <span className="text-gray-400">
                    ({selectedForCheckout?.length}/{updatedCartItems.length})
                  </span>
                </label>
                <button
                  className="flex items-center gap-1.5 text-sm font-medium text-red-500 transition-colors hover:text-red-600"
                  onClick={() => handleDeleteAllFromCart()}
                  type="button"
                >
                  <FiTrash2 /> Clear cart
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {updatedCartItems?.map(
                  (product: SingleCartItem, index: number) => (
                    <SingleItemOfCartCard
                      key={product._id}
                      product={product}
                      selectedForCheckout={selectedForCheckout}
                      handleSelectOrUnselectSingle={
                        handleSelectOrUnselectSingle
                      }
                      handleUpdateQuantity={handleUpdateQuantity}
                      handleDeleteFromCart={handleDeleteFromCart}
                      isLastItem={updatedCartItems?.length === index + 1}
                    />
                  ),
                )}
              </div>
            </div>
          </div>

          {/* Summary column */}
          <div className="lg:col-span-1">
            <CartSummary
              totalQuantity={totalQuantity}
              totalProductPrice={totalProductPrice}
              totalDiscount={totalDiscount}
              selectedCount={selectedForCheckout.length}
              shopSettings={shopSettings}
              onCheckout={handleCheckout}
              offerTotals={offerTotals}
            />
          </div>
        </div>
      ) : (
        <NoCartItemFound />
      )}
    </div>
  );
};

export default CartPageOverview;
