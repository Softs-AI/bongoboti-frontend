"use client";
import CartView, { CartLoading } from "@/Components/CartComponents/CartView";
import { deleteModal } from "@/Components/utils/commonModal";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleLocalCartItem } from "@/Types/localCartTypes";
import { gtmDataLayerDataPass } from "@/lib/gtm";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";

const NoUserCartOverview = () => {
  const router = useRouter();
  const {
    localCartItems,
    handleDeleteItemFromLocalCart,
    handleAddToLocalCheckout,
    handleClearLocalCart,
    updateLocalCartRefreshCounter,
    handleUpdateSingleCartItem,
  }: ContextDataType = useContext(LocalDataContext);

  const [selectedForCheckout, setSelectedForCheckout] = useState<
    SingleLocalCartItem[]
  >([]);
  const [isInitialLoad, setIsInitialLoad] = useState<boolean>(true);
  // The cart lives in the browser: until it is read, "empty" is not known yet.
  const [isRead, setIsRead] = useState<boolean>(false);

  useEffect(() => setIsRead(true), []);

  const handleSelectOrUnselectAll = (type: string) => {
    if (type === "select") {
      setSelectedForCheckout(localCartItems);
    } else {
      setSelectedForCheckout([]);
    }
  };

  const handleSelectOrUnselectSingle = (product: SingleLocalCartItem) => {
    const isExist = selectedForCheckout.some(
      (item: SingleLocalCartItem) => item.id === product.id,
    );
    if (isExist) {
      setSelectedForCheckout(
        selectedForCheckout.filter(
          (singleItem: SingleLocalCartItem) => singleItem.id !== product.id,
        ),
      );
    } else {
      setSelectedForCheckout([...selectedForCheckout, product]);
    }
  };

  const handleUpdateQuantity = () => {
    const selectedArray: SingleLocalCartItem[] = [];
    selectedForCheckout.map((single: SingleLocalCartItem) => {
      const item = localCartItems.find(
        (sin: SingleLocalCartItem) => sin.id === single.id,
      );
      selectedArray.push(item!);
    });
    setSelectedForCheckout(selectedArray);
  };

  const handleCheckout = () => {
    handleAddToLocalCheckout(selectedForCheckout);
    toast.success("Added for checkout");
    router.push(ROUTES.CHECKOUT);
  };

  const handleDeleteFromCart = (id: string) => {
    deleteModal("Cart", () => {
      handleDeleteItemFromLocalCart(id);
      setSelectedForCheckout(
        selectedForCheckout.filter(
          (single: SingleLocalCartItem) => single?.id !== id,
        ),
      );
      toast.success("Removed from your cart");
    });
  };

  const handleDeleteAllFromCart = () => {
    deleteModal(
      "Cart",
      () => {
        handleClearLocalCart();
        setSelectedForCheckout([]);
        updateLocalCartRefreshCounter();
        window.location.reload();
        toast.success("Cart Cleared");
      },
      true,
    );
  };

  useEffect(() => {
    let price = 0;
    let discount = 0;
    selectedForCheckout?.map((singleItem: SingleLocalCartItem) => {
      price += singleItem?.price * singleItem?.quantity;
      discount +=
        (singleItem?.price - singleItem?.discountPrice) * singleItem?.quantity;
    });
    if (selectedForCheckout?.length) {
      const data = {
        event: "view_cart",
        url: window.location.href,
        value: price - discount,
        user_id: "",
        user_name: "",
        user_phone_number: "",
        user_email: "",
        user_zip: "",
        user_district: "",
        user_log_in_status: "not logged in",
        items: selectedForCheckout
          ? selectedForCheckout.map((single: SingleLocalCartItem) => {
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
  }, [selectedForCheckout]);

  useEffect(() => {
    if (localCartItems) {
      if (isInitialLoad) {
        handleSelectOrUnselectAll("select");
        setIsInitialLoad(false);
      } else if (
        !isInitialLoad &&
        selectedForCheckout.length === localCartItems.length
      ) {
        handleSelectOrUnselectAll("select");
      } else {
        handleUpdateQuantity();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localCartItems]);

  if (!isRead) return <CartLoading />;

  const items = localCartItems ?? [];

  return (
    <CartView
      lines={items.map((item) => ({
        key: item.id,
        name: item.name,
        variantLabel: item.variantLabel,
        image: item.mainImageUrl,
        href: item.slug ? ROUTES.PRODUCTS.VIEW(item.slug) : undefined,
        price: item.price,
        discountPrice: item.discountPrice,
        quantity: item.quantity,
        isPreOrder: item.isPreOrder,
        selected: selectedForCheckout.some((single) => single?.id === item.id),
      }))}
      onToggle={(key) => {
        const item = items.find((single) => single.id === key);
        if (item) handleSelectOrUnselectSingle(item);
      }}
      onToggleAll={(select) =>
        handleSelectOrUnselectAll(select ? "select" : "unselect")
      }
      onQuantity={handleUpdateSingleCartItem}
      onRemove={handleDeleteFromCart}
      onClear={handleDeleteAllFromCart}
      onCheckout={handleCheckout}
    />
  );
};

export default NoUserCartOverview;
