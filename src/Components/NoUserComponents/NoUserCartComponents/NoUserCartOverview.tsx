"use client";
import {
  OfferDiscountRows,
  OfferProgressNotes,
} from "@/Components/ReusableComponents/OfferPrice/OfferSummaryRows";
import { useOfferTotals } from "@/hooks/useActiveOffers";
import { NoCartItemFound } from "@/Components/ReusableComponents/NoResultFound/NoResultFound";
import { deleteModal } from "@/Components/utils/commonModal";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleLocalCartItem } from "@/Types/localCartTypes";
import { gtmDataLayerDataPass } from "@/lib/gtm";
import {
  Check,
  ShoppingBag,
  Trash2,
  Truck,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import { NoUserCartItem } from "./NoUserCartSingleItem";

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

const SummaryRow = ({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string | number | ReactNode;
  highlight?: boolean;
}) => (
  <div className="flex items-center justify-between py-2.5">
    <span className="text-sm text-gray-500">{label}</span>
    <span
      className={`text-sm font-semibold tabular-nums ${
        highlight ? "text-lg font-bold text-[#8a1538]" : "text-gray-900"
      }`}
    >
      {value}
    </span>
  </div>
);

const NoUserCartOverview = () => {
  const router = useRouter();
  const {
    localCartItems,
    handleDeleteItemFromLocalCart,
    handleAddToLocalCheckout,
    handleClearLocalCart,
    updateLocalCartRefreshCounter,
  }: ContextDataType = useContext(LocalDataContext);

  const [selectedForCheckout, setSelectedForCheckout] = useState<
    SingleLocalCartItem[]
  >([]);
  const [totalQuantity, setTotalQuantity] = useState<number>(0);
  const [totalProductPrice, setTotalProductPrice] = useState<number>(0);
  const [totalDiscount, setTotalDiscount] = useState<number>(0);
  const [isInitialLoad, setIsInitialLoad] = useState<boolean>(true);

  // Delivery zone isn't chosen yet, so only the discounts and thresholds matter.
  const offerTotals = useOfferTotals(selectedForCheckout ?? [], 0);
  const subtotal =
    totalProductPrice - totalDiscount - offerTotals.offerDiscount;
  const allSelected =
    localCartItems?.length > 0 &&
    selectedForCheckout?.length === localCartItems.length;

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
    deleteModal("Cart", () => {
      handleClearLocalCart();
      setSelectedForCheckout([]);
      updateLocalCartRefreshCounter();
      window.location.reload();
      toast.success("Cart Cleared");
    }, true);
  };

  useEffect(() => {
    let quantity = 0;
    let price = 0;
    let discount = 0;
    selectedForCheckout?.map((singleItem: SingleLocalCartItem) => {
      (quantity += singleItem?.quantity),
        (price += singleItem?.price * singleItem?.quantity);
      discount +=
        (singleItem?.price - singleItem?.discountPrice) * singleItem?.quantity;
    });
    setTotalQuantity(quantity);
    setTotalProductPrice(price);
    setTotalDiscount(discount);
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

  return (
    <div
      className={`mx-auto mt-2 max-w-7xl px-1 sm:px-2 ${
        localCartItems?.length ? "pb-36 lg:pb-8" : "pb-24 md:pb-8"
      }`}
    >
      {/* Page header */}
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#8a1538]/10 text-[#8a1538]">
          <ShoppingBag className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
            Shopping Bag
          </h1>
          <p className="text-sm text-gray-500">
            {localCartItems?.length
              ? `${localCartItems.length} item${localCartItems.length !== 1 ? "s" : ""} in your bag`
              : "Your bag is empty"}
          </p>
        </div>
      </div>

      {localCartItems?.length ? (
        <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
          {/* ── Cart items ── */}
          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-2xl border border-gray-100 bg-white/80 p-4 shadow-sm backdrop-blur-sm sm:p-5">
              {/* Toolbar */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <CartCheckbox
                    checked={allSelected}
                    onChange={() =>
                      handleSelectOrUnselectAll(
                        allSelected ? "unselect" : "select",
                      )
                    }
                    label={allSelected ? "Unselect all items" : "Select all items"}
                  />
                  <button
                    type="button"
                    className="text-sm font-medium text-gray-700 transition-colors hover:text-[#8a1538]"
                    onClick={() =>
                      handleSelectOrUnselectAll(
                        allSelected ? "unselect" : "select",
                      )
                    }
                  >
                    {allSelected ? "Unselect All" : "Select All"}
                  </button>
                  <span className="text-sm text-gray-400">
                    ({selectedForCheckout.length}/{localCartItems.length})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAllFromCart()}
                  className="flex items-center gap-1.5 rounded-xl border border-red-100 bg-red-50/50 px-3 py-1.5 text-xs font-semibold text-red-600 transition-all hover:bg-red-50 hover:shadow-sm"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear Bag
                </button>
              </div>

              {/* Item list */}
              <div className="space-y-3">
                {localCartItems.map((product: SingleLocalCartItem) => (
                  <NoUserCartItem
                    key={product.id}
                    product={product}
                    selectedForCheckout={selectedForCheckout}
                    handleSelectOrUnselectSingle={handleSelectOrUnselectSingle}
                    handleDeleteFromCart={handleDeleteFromCart}
                    isLastItem={false}
                  />
                ))}
              </div>
            </div>

            <p className="text-center text-xs text-gray-400 lg:hidden">
              <Link
                href={ROUTES.PRODUCTS.HOME}
                className="font-medium text-[#8a1538] hover:underline"
              >
                Continue shopping
              </Link>
            </p>
          </div>

          {/* ── Order summary ── */}
          <div className="lg:col-span-1">
            <div className="sticky top-4 space-y-4">
              <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                <div className="border-b border-gray-100 bg-gradient-to-r from-[#fcf5f7] to-white px-5 py-4">
                  <h2 className="text-lg font-bold text-gray-900">
                    Order Summary
                  </h2>
                  <p className="text-xs text-gray-500">
                    {selectedForCheckout.length} of {localCartItems.length}{" "}
                    selected
                  </p>
                </div>

                <div className="divide-y divide-gray-50 px-5">
                  <SummaryRow label="Items" value={totalQuantity} />
                  <SummaryRow
                    label="Product Price"
                    value={`৳${totalProductPrice}`}
                  />
                  {totalDiscount > 0 && (
                    <SummaryRow
                      label="You Save"
                      value={
                        <span className="text-emerald-600">
                          −৳{totalDiscount}
                        </span>
                      }
                    />
                  )}
                  <OfferDiscountRows
                    totals={offerTotals}
                    className="flex items-center justify-between gap-3 py-2.5 text-sm"
                  />
                  <SummaryRow
                    label="Subtotal"
                    value={`৳${subtotal}`}
                    highlight
                  />
                </div>

                <div className="mx-5 mt-3">
                  <OfferProgressNotes totals={offerTotals} />
                </div>

                <div className="mx-5 mb-4 mt-3 rounded-xl border border-gray-100 bg-[#fcf5f7]/50 p-3">
                  <div className="flex items-start gap-2">
                    <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#8a1538]" />
                    <div className="text-xs text-gray-600">
                      <p className="font-semibold text-gray-800">
                        Delivery Charges
                      </p>
                      {offerTotals.isFreeDelivery ? (
                        <p className="mt-1 font-semibold text-emerald-600">
                          Free delivery on this order
                        </p>
                      ) : (
                        <>
                          <p className="mt-1">Inside Dhaka: ৳80</p>
                          <p>Outside Dhaka: ৳150</p>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-100 bg-gray-50/50 px-5 py-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">
                      Estimated Total
                    </span>
                    <span className="text-sm font-semibold text-gray-900">
                      ৳{subtotal}{" "}
                      <span className="text-xs font-normal text-gray-400">
                        + delivery
                      </span>
                    </span>
                  </div>
                </div>

                <div className="hidden space-y-2 px-5 pb-5 pt-4 lg:block">
                  <button
                    type="button"
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#8a1538] to-[#861733] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#8a1538]/20 transition-all hover:scale-[1.01] hover:shadow-xl active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
                    disabled={!selectedForCheckout.length}
                    onClick={() => handleCheckout()}
                  >
                    <Zap className="h-4 w-4" />
                    Secure Checkout
                    {selectedForCheckout.length > 0 && (
                      <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">
                        {selectedForCheckout.length}
                      </span>
                    )}
                  </button>
                  <Link
                    href={ROUTES.PRODUCTS.HOME}
                    className="block w-full py-2 text-center text-sm font-medium text-gray-500 transition-colors hover:text-[#8a1538]"
                  >
                    Continue Shopping
                  </Link>
                  <p className="text-center text-[10px] text-gray-400">
                    🔒 Safe payment · 100% authentic products
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-gray-100 bg-white/80 p-6 shadow-sm">
          <NoCartItemFound />
        </div>
      )}

      {/* ── Mobile floating checkout bar ── */}
      {localCartItems?.length > 0 && (
        <div
          role="region"
          aria-label="Checkout actions"
          className="fixed inset-x-0 bottom-[4.25rem] z-[100] border-t border-[#8a1538]/15 bg-white/95 px-4 py-3 shadow-[0_-8px_32px_rgba(0,0,0,0.12)] backdrop-blur-xl lg:hidden"
        >
          <div className="mx-auto flex max-w-lg items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-medium text-gray-500">
                {selectedForCheckout.length} of {localCartItems.length} selected
              </p>
              <p className="text-xl font-bold tabular-nums text-[#8a1538]">
                ৳{subtotal}
              </p>
              <p className="text-[10px] text-gray-400">+ delivery at checkout</p>
            </div>
            <button
              type="button"
              onClick={() => handleCheckout()}
              disabled={!selectedForCheckout.length}
              className="flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#8a1538] to-[#861733] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#8a1538]/25 transition-all hover:scale-[1.02] hover:shadow-xl active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
            >
              <Zap className="h-4 w-4" />
              Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NoUserCartOverview;
