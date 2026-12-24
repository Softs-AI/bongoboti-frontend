"use client";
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
import { deleteModal, notLoggedInModal } from "../utils/commonModal";
import CartView, { CartLoading } from "./CartView";

interface Props {
  accessToken: string;
}

const CartPageOverview = ({ accessToken }: Props) => {
  const queryClient = useQueryClient();
  const router = useRouter();

  const [selectedForCheckout, setSelectedForCheckout] = useState<
    SingleCartItem[]
  >([]);

  const [updatedCartItems, setUpdatedCartItems] = useState<SingleCartItem[]>();
  const [changedCount, setChangedCount] = useState<number>(0);
  const [updateTotalCount, setUpdateTotalCount] = useState<number>(0);
  const [isInitialLoad, setIsInitialLoad] = useState<boolean>(true);

  const { isCartLoading, cartItems, userHeaderDetails }: ContextDataType =
    useContext(LocalDataContext);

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
      deleteModal(
        "Cart",
        () =>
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
    // An empty list counts too, or the last saree removed would stay on screen.
    if (cartItems) {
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
    let price = 0;
    let discount = 0;
    selectedForCheckout?.map((singleItem: SingleCartItem) => {
      price += singleItem.price * singleItem.quantity;
      discount +=
        (singleItem.price - singleItem.discountPrice) * singleItem.quantity;
    });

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

  if (isCartLoading) return <CartLoading />;

  const items = updatedCartItems ?? cartItems ?? [];

  return (
    <CartView
      lines={items.map((item) => ({
        key: item.productId,
        name: item.name,
        variantLabel: item.variantLabel,
        image: item.image,
        price: item.price,
        discountPrice: item.discountPrice,
        quantity: item.quantity,
        isPreOrder: item.isPreOrder,
        selected: selectedForCheckout.some(
          (single) => single.productId === item.productId,
        ),
      }))}
      onToggle={(key) => {
        const item = items.find((single) => single.productId === key);
        if (item) handleSelectOrUnselectSingle(item);
      }}
      onToggleAll={(select) =>
        handleSelectOrUnselectAll(select ? "select" : "unselect")
      }
      onQuantity={(key, quantity) => {
        const item = items.find((single) => single.productId === key);
        if (item) handleUpdateQuantity(item, quantity);
      }}
      onRemove={(key) => {
        const item = items.find((single) => single.productId === key);
        if (item) handleDeleteFromCart(item._id);
      }}
      onClear={handleDeleteAllFromCart}
      onCheckout={handleCheckout}
    />
  );
};

export default CartPageOverview;
