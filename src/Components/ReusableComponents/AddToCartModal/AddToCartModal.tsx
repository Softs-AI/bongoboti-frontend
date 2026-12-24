import { playOrderErrorSound } from "@/Components/utils/orderErrorSound";
import {
  OfferDiscountRows,
  OfferProgressNotes,
} from "@/Components/ReusableComponents/OfferPrice/OfferSummaryRows";
import { OfferTag } from "@/Components/ReusableComponents/OfferPrice/OfferPrice";
import { useOfferPrice, useOfferTotals } from "@/hooks/useActiveOffers";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { discountPercentage } from "@/Components/utils/PriceCalculator";
import { maximumQuantityModal } from "@/Components/utils/commonModal";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleProductOfList } from "@/Types/productTypes";
import { gtmDataLayerDataPass } from "@/lib/gtm";
import {
  addToCheckoutApi,
  getCouponDetailsApi,
} from "@/services/checkoutServices";
import {
  createNewIncompleteOrderApi,
  createNewOrderWithoutUserApi,
} from "@/services/orderServices";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { invalidateUserData } from "@/services/invalidateUserData";
import { useAutoDeliveryZone } from "@/hooks/useAutoDeliveryZone";
import { useFormik } from "formik";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useContext, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { RxCross2 } from "react-icons/rx";
import { FiMinus, FiPlus } from "react-icons/fi";
import { IoCartOutline } from "react-icons/io5";
import * as Yup from "yup";
import DeliveryDetailsFormForBuyNow from "../CheckoutPageComponents/DeliveryDetailsFormForBuyNow";
import Cookies from "js-cookie";
import { v4 as uuidv4 } from "uuid";
import { getSingleProductDetailsApi } from "@/services/productsServices";
import { addToCartApi } from "@/services/cartServices";
import VariantSelector from "@/Components/SingleProductDetails/SingleProductDetailsOverview/VariantSelector";
import { useProductVariants } from "@/Components/SingleProductDetails/SingleProductDetailsOverview/useProductVariants";
import { notifyCartItemAdded } from "@/Components/utils/cartAddedEvent";
import {
  BONGOBOTIKA_ORIGIN,
  markBongobotikaProduct,
} from "@/Components/utils/bongobotikaOrigin";
// import { trackStorefrontEvent } from "@/Components/Analytics/VisitorTracker";

interface Props {
  product: SingleProductOfList;
  handleClose: () => void;
  accessToken: string;
  /**
   * "cart" trims the modal down to variant + quantity + an add-to-cart action;
   * "buyNow" (default) keeps the full checkout form.
   */
  mode?: "cart" | "buyNow";
  /** The order's `createdFrom` when it's placed from this modal. */
  createdFrom?: string;
}
const AddToCartModal = ({
  product,
  handleClose,
  accessToken,
  mode = "buyNow",
  createdFrom = "buy now",
}: Props) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const sessionId = Cookies.get("sessionId");
  const { handleAddToLocalCheckout, handleAddToLocalCart }: ContextDataType =
    useContext(LocalDataContext);
  const [quantity, setQuantity] = React.useState<number>(1);
  const isCartMode = mode === "cart";

  // List payloads only carry variant ids, so the full variant objects have to
  // be fetched before anything can be selected.
  const hasVariants = Boolean(product?.variants?.length);
  const { api: singleProductApi, getKey: singleProductKey } =
    getSingleProductDetailsApi(product?.slug);
  // `isInitialLoading`, not `isLoading`: a disabled query has no data and never
  // fetches, so it sits in the "loading" status forever. Reading `isLoading`
  // here left the add-to-cart button permanently disabled for every product
  // without variants, which is the case where no request is made at all.
  const { data: productDetailsData, isInitialLoading: isVariantsLoading } =
    useQuery(singleProductKey(), singleProductApi, {
      enabled: hasVariants && Boolean(product?.slug),
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5,
    });

  const { variantOptions, selectedVariant, selectedVariantId, selectVariant } =
    useProductVariants(productDetailsData?.result);

  // Everything downstream reads this, so an unfetched or variant-less product
  // simply keeps using the list item it was opened with.
  const activeProduct = selectedVariant ?? product;

  const handleSelectVariant = (variant: SingleProductOfList) => {
    selectVariant(variant);
    setQuantity(1);
  };
  const [deliveryCharge, setDeliveryCharge] = useState<number>(150);
  const [totalProductPrice, setTotalProductPrice] = useState<number>(0);
  const [totalDiscount, setTotalDiscount] = useState<number>(0);
  const [delivery, setDelivery] = useState<string>("inside dhaka");
  // See NoUserCheckoutOverview — same IP-based default, same manual override.
  const chooseDelivery = useAutoDeliveryZone(setDelivery);
  const [paymentMethod, setPaymentMethod] = useState<string>("COD");
  const [isCreatingOrder, setIsCreatingOrder] = useState<boolean>(false);
  const [couponCode, setCouponCode] = useState<string>("");
  const [isApiEnabled, setIsApiEnabled] = useState<boolean>(false);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const { finalPrice, offerLabel } = useOfferPrice(activeProduct.discountPrice);
  const offerTotals = useOfferTotals(
    [{ discountPrice: activeProduct.discountPrice, quantity }],
    deliveryCharge,
  );

  const handleChangeQuantity = (type: string) => {
    if (type === "increase") {
      if (quantity === 50) {
        toast.error("Minimum quantity is 50");
        maximumQuantityModal();
      } else {
        setQuantity(quantity + 1);
      }
    } else {
      if (quantity > 1) {
        setQuantity(quantity - 1);
      } else {
        // minimumQuantityModal();
        toast.error("Minimum quantity is 1");
      }
    }
  };

  const { api: AddToCheckoutApi } = addToCheckoutApi();

  const { mutateAsync: addToCartMutateAsync } = useMutation(AddToCheckoutApi, {
    onSuccess: () => {
      // refetch();
      handleClose();
      router.push(ROUTES.CHECKOUT);
      invalidateUserData(queryClient);
      setQuantity(1);
    },
  });

  const { api: AddToCartApi } = addToCartApi();

  const { mutateAsync: addToCartOnlyMutateAsync } = useMutation(AddToCartApi, {
    onSuccess: () => {
      invalidateUserData(queryClient);
      handleClose();
    },
  });

  // Orders that go on through the cart or checkout page are credited at checkout.
  const markOrigin = () => {
    if (createdFrom === BONGOBOTIKA_ORIGIN) markBongobotikaProduct(activeProduct);
  };

  const handleAddToCartOnly = async () => {
    markOrigin();
    // trackStorefrontEvent("add_to_cart", { title: activeProduct?.name });
    if (accessToken) {
      toast.promise(
        addToCartOnlyMutateAsync({
          productId: activeProduct?._id || "",
          quantity: quantity,
        }).then((res) => {
          notifyCartItemAdded({
            name: activeProduct?.name,
            imageUrl: activeProduct?.mainImageUrl,
            price: activeProduct?.discountPrice,
            quantity,
          });
          return res;
        }),
        {
          success: "Product Added to cart Successful",
          error: "Error Adding Product to cart",
          loading: "Adding Product to cart",
        },
        { id: "add-to-cart-product" },
      );
    } else {
      handleAddToLocalCart({ ...activeProduct, quantity: quantity });
      toast.success("Product Added to cart Successful");
      handleClose();
    }
  };

  const handleAddToCheckout = async () => {
    markOrigin();
    const data = {
      products: [
        {
          productDetails: activeProduct?._id,
          quantity: quantity,
        },
      ],
    };

    if (accessToken) {
      toast.promise(
        addToCartMutateAsync(data),
        {
          success: "Product Added for checkout Successful",
          error: "Error Adding Product to checkout",
          loading: "Adding Product to checkout",
        },
        {
          id: "add-to-checkout-product",
        },
      );
    } else {
      const products = [
        {
          _id: activeProduct?._id,
          id: activeProduct?.id,
          name: activeProduct?.name,
          brand: activeProduct?.brand,
          variantLabel: activeProduct?.variantLabel ?? "",
          image: activeProduct?.mainImageUrl,
          discountPrice: activeProduct?.discountPrice,
          price: activeProduct?.price,
          quantity: quantity,
          productCategory: activeProduct?.productCategory,
        },
      ];
      handleAddToLocalCheckout(products);
      toast.success("Added for checkout");
      router.push(ROUTES.CHECKOUT);
    }
  };

  const validationSchema = Yup.object().shape({
    name: Yup.string().required("Name is required"),
    email: Yup.string().email("Invalid email"),
    phone: Yup.string().required("Phone number is required").min(11).max(11),
    zipCode: Yup.string(),
    deliveryAddress: Yup.string().required("Address is required"),
  });

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      phone: "",
      division: "",
      district: "",
      zipCode: "",
      deliveryAddress: "",
      note: "",
      bkashAccount: "",
      paidAmount: 0,
      transactionId: "",
    },
    validationSchema: validationSchema,
    onSubmit: (values) => {
      setIsCreatingOrder(true);
      const userDetails = {
        name: values?.name,
        phone: values?.phone,
        deliveryAddress: values?.deliveryAddress,
        note: values?.note,
        email: values?.email,
        district: values.district,
        zipCode: values.zipCode,
      };
      localStorage.setItem("userDetails", JSON.stringify(userDetails));

      const orderData = {
        name: values.name,
        phoneNumber: values.phone,
        email: values.email,
        district: values.district,
        zipCode: values.zipCode,
        deliveryAddress: values.deliveryAddress,
        delivery: delivery,
        paymentMethod: paymentMethod,
        bkashNumber: values.bkashAccount,
        transactionId: values.transactionId,
        orderStatus: "Pending",
        orderType: "auto",
        createdBy: "user",
        createdFrom,
        userIpAddress:
          localStorage.getItem("ip_address") ?? values.phone ?? "not-found",
        signUpMethod: "none",
        signUpBy: "from order",
        couponDiscount: couponDiscount ?? 0,
        coupon: {
          couponDetails: couponData?.result?._id ?? null,
          couponCreatorDetails: couponData?.result?.userDetails ?? null,
          couponCode: couponData?.result?.couponCode ?? null,
          discount: couponData?.result?.discountAmount ?? null,
        },
        trackingHistory: [
          { time: new Date(), message: "Order Created Successfully" },
        ],
        notes: [
          {
            name: values.name,
            image: "",
            time: new Date(),
            message: values.note,
          },
        ],
        products: [
          {
            productId: activeProduct?._id,
            quantity: quantity,
          },
        ],
        userSubmittedAmount: values.paidAmount ?? 0,
        sessionId: sessionId,
        // The server recomputes these offers from its own prices and clock.
        applyOffers: true,
      };

      toast.promise(
        createNewOrderMutedAsync(orderData),
        {
          success: "Order Created Successful",
          error: "Error Placing order",
          loading: "Creating New order",
        },
        {
          id: "add-new-order",
        },
      );
    },
  });

  const { api: couponDetailsGetApi, getKey: couponDetailsGetKey } =
    getCouponDetailsApi(couponCode);
  const {
    data: couponData,
    isLoading,
    refetch,
  } = useQuery(couponDetailsGetKey(), couponDetailsGetApi, {
    enabled: isApiEnabled,
    refetchOnWindowFocus: false,
    onSuccess(data) {
      const discount =
        data.result.discountType === "FIXED"
          ? data.result.discountAmount
          : ((totalProductPrice - totalDiscount) * data.result.discountAmount) /
            100;
      setCouponDiscount(discount);
    },
  });

  const { api: CreateOrderWithoutUserApi } = createNewOrderWithoutUserApi();

  const { mutateAsync: createNewOrderMutedAsync } = useMutation(
    CreateOrderWithoutUserApi,
    {
      onSuccess: (data) => {
        setIsCreatingOrder(false);
        Cookies.remove("sessionId");
        const newSessionId = uuidv4();
        Cookies.set("sessionId", newSessionId);
        router.push(ROUTES.SUCCESS(data?.result?.orderId));
      },
      onError: () => {
        setIsCreatingOrder(false);
        playOrderErrorSound();
      },
    },
  );

  useEffect(() => {
    if (activeProduct) {
      let price = 0;
      let discount = 0;

      setTotalProductPrice(activeProduct.price * quantity);
      setTotalDiscount(
        activeProduct.price * quantity - activeProduct.discountPrice * quantity,
      );
      if (activeProduct?.id) {
        const fakeData = {
          event: "initiate_checkout",
          url: window.location.href,
          value: price - discount,
          user_id: "",
          user_name: "",
          user_phone_number: "",
          user_email: "",
          user_zip: "",
          user_district: "",
          user_log_in_status: "not logged in",
          items: [
            {
              item_id: activeProduct?.id,
              item_name: activeProduct?.name,
              price: activeProduct?.discountPrice,
              item_brand: activeProduct?.brand,
              item_category: activeProduct?.productCategory,
              item_quantity: quantity,
              // slug: single?.slug,
              sku: activeProduct?.id?.replace(/^[A-Z]+-/, ""),
            },
          ],
        };
        gtmDataLayerDataPass(fakeData);
      }
    }
  }, [activeProduct, quantity]);

  useEffect(() => {
    if (delivery === "inside dhaka") {
      setDeliveryCharge(80);
    } else {
      setDeliveryCharge(150);
    }
  }, [delivery]);

  useEffect(() => {
    const loc = localStorage.getItem("userDetails");
    const userDetails = loc && JSON.parse(loc);
    if (userDetails) {
      formik.setFieldValue("name", userDetails?.name);
      formik.setFieldValue("phone", userDetails?.phone);
      formik.setFieldValue("deliveryAddress", userDetails?.deliveryAddress);
      formik.setFieldValue("note", userDetails?.note);
      formik.setFieldValue("district", userDetails?.district);
      formik.setFieldValue("zipCode", userDetails?.zipCode);
      formik.setFieldValue("email", userDetails?.email);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { api: CreateIncompleteOrderWithoutUserApi } =
    createNewIncompleteOrderApi();

  const { mutateAsync: createIncompleteOrderMutedAsync } = useMutation(
    CreateIncompleteOrderWithoutUserApi,
    {
      onError: () => {
        setIsCreatingOrder(false);
      },
    },
  );

  useEffect(() => {
    // Incomplete orders track abandoned checkouts, so they only make sense in
    // buy-now mode. Cart mode never shows the delivery form, yet the saved
    // details restored from localStorage would still satisfy the check below
    // and log an order the customer never started.
    if (isCartMode) return;

    const handler = setTimeout(() => {
      const orderData = {
        name: formik.values.name,
        phoneNumber: formik.values.phone,
        deliveryAddress: formik.values.deliveryAddress,
        sessionId: sessionId,
        status: "Pending",
        userIpAddress: localStorage.getItem("ip_address") ?? "not-found",
        notes: [
          {
            name: formik.values.name,
            image: "",
            time: new Date(),
            message: formik.values.note,
          },
        ],
        products: [
          {
            productDetails: activeProduct?._id,
            quantity: quantity,
          },
        ],
      };

      // Only fire API if fields are valid
      if (
        orderData.name &&
        orderData.phoneNumber &&
        orderData.phoneNumber.length >= 11
      ) {
        createIncompleteOrderMutedAsync(orderData);
      }
    }, 800); // Debounce delay

    return () => clearTimeout(handler); // Clear previous timer when user types
  }, [
    isCartMode,
    formik.values.name,
    formik.values.phone,
    formik.values.deliveryAddress,
    formik.values.note,
    activeProduct,
  ]);

  const discount = discountPercentage(activeProduct.price, finalPrice);
  const lineSubtotal = activeProduct.discountPrice * quantity;
  const grandTotal =
    lineSubtotal +
    offerTotals.deliveryCharge -
    Number(couponDiscount ?? 0) -
    offerTotals.offerDiscount;

  const productPanel = (
    <div className="p-5 sm:p-6">
      <div className="flex gap-4">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#f6f1f2] ring-1 ring-black/5 sm:h-28 sm:w-28">
          <Image
            src={generateProductImage(activeProduct.mainImageUrl)}
            alt={activeProduct.name}
            fill
            sizes="112px"
            className="object-contain p-2"
          />
          {discount > 0 ? (
            <span className="absolute left-0 top-0 rounded-br-lg bg-primary px-1.5 py-0.5 text-[10px] font-bold text-white">
              -{discount}%
            </span>
          ) : null}
          <OfferTag
            label={offerLabel}
            className="absolute bottom-1 left-1"
          />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="line-clamp-2 text-base font-semibold leading-snug text-gray-900 sm:text-lg">
            {activeProduct.name}
          </h2>
          <p className="mt-1 truncate text-xs text-gray-500">
            {activeProduct.brand}
            {activeProduct.variantLabel ? ` · ${activeProduct.variantLabel}` : ""}
          </p>
          <span
            className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              activeProduct.isPreOrder
                ? "bg-fuchsia-50 text-fuchsia-700"
                : activeProduct.isAvailable
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-600"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                activeProduct.isPreOrder
                  ? "bg-fuchsia-500"
                  : activeProduct.isAvailable
                    ? "bg-emerald-500"
                    : "bg-red-500"
              }`}
            />
            {activeProduct.isPreOrder
              ? "Pre-Order · ships when stock arrives"
              : activeProduct.isAvailable
                ? "In Stock"
                : "Out of Stock"}
          </span>
        </div>
      </div>

      {hasVariants ? (
        isVariantsLoading ? (
          <div className="mt-4 h-[62px] w-full animate-pulse rounded-xl bg-gray-100" />
        ) : (
          <VariantSelector
            variants={variantOptions}
            selectedVariantId={selectedVariantId}
            onSelect={handleSelectVariant}
          />
        )
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-gray-900">
              ৳{finalPrice}
            </span>
            {activeProduct.price !== finalPrice ? (
              <span className="text-sm text-gray-400 line-through">
                ৳{activeProduct.price}
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 text-[11px] uppercase tracking-wider text-gray-400">
            Unit price
          </p>
        </div>

        <div className="inline-flex items-center overflow-hidden rounded-xl border border-gray-200">
          <button
            type="button"
            onClick={() => handleChangeQuantity("decrease")}
            aria-label="decrease quantity"
            className="grid h-10 w-10 place-items-center text-gray-600 transition-colors hover:bg-gray-50 active:bg-gray-100"
          >
            <FiMinus />
          </button>
          <span className="w-10 text-center text-sm font-semibold tabular-nums">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => handleChangeQuantity("increase")}
            aria-label="increase quantity"
            className="grid h-10 w-10 place-items-center text-gray-600 transition-colors hover:bg-gray-50 active:bg-gray-100"
          >
            <FiPlus />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl bg-white text-black shadow-2xl ring-1 ring-black/5 ${
        isCartMode ? "sm:max-w-[440px]" : "sm:max-w-[560px] lg:max-w-[900px]"
      }`}
    >
      <button
        type="button"
        onClick={() => handleClose()}
        aria-label="close modal"
        className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/80 text-gray-500 backdrop-blur transition-colors hover:bg-gray-100 hover:text-gray-900"
      >
        <RxCross2 />
      </button>

      {isCartMode ? (
        <>
          {productPanel}
          <div className="border-t border-gray-100 bg-[#faf7f8] p-5 sm:p-6">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="text-gray-500">
                Subtotal ({quantity} {quantity > 1 ? "items" : "item"})
              </span>
              <span className="text-base font-bold text-gray-900">
                ৳{finalPrice * quantity}
              </span>
            </div>
            <button
              type="button"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.99] disabled:translate-y-0 disabled:bg-slate-400 disabled:shadow-none"
              onClick={() => handleAddToCartOnly()}
              disabled={
                quantity < 1 ||
                (!activeProduct.isAvailable && !activeProduct.isPreOrder) ||
                isVariantsLoading
              }
            >
              <IoCartOutline className="text-lg" />
              Add To Cart
            </button>
          </div>
        </>
      ) : (
        <div className="max-h-[85vh] overflow-y-auto lg:grid lg:max-h-none lg:grid-cols-[minmax(0,360px)_1fr]">
          <div className="bg-[#faf7f8] lg:border-r lg:border-gray-100">
            {productPanel}
            <div className="border-t border-gray-100 px-5 pb-5 sm:px-6 sm:pb-6 lg:pt-5">
              <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                Order Summary
              </h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-500">Subtotal</dt>
                  <dd className="font-medium">৳{lineSubtotal}</dd>
                </div>
                {totalDiscount > 0 ? (
                  <div className="flex justify-between text-emerald-600">
                    <dt>You save</dt>
                    <dd className="font-medium">-৳{totalDiscount}</dd>
                  </div>
                ) : null}
                {couponDiscount ? (
                  <div className="flex justify-between text-emerald-600">
                    <dt>Coupon</dt>
                    <dd className="font-medium">-৳{couponDiscount}</dd>
                  </div>
                ) : null}
                <OfferDiscountRows
                  totals={offerTotals}
                  className="flex justify-between"
                />
                <div className="flex justify-between">
                  <dt className="text-gray-500">Delivery</dt>
                  <dd className="font-medium">
                    {offerTotals.deliveryCharge > 0 ? (
                      `৳${offerTotals.deliveryCharge}`
                    ) : (
                      <span className="text-emerald-600">Free</span>
                    )}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-gray-200 pt-2 text-base">
                  <dt className="font-semibold">Total</dt>
                  <dd className="font-bold text-primary">৳{grandTotal}</dd>
                </div>
              </dl>
              <div className="mt-3">
                <OfferProgressNotes totals={offerTotals} />
              </div>
            </div>
          </div>

          <div className="lg:max-h-[85vh] lg:overflow-y-auto">
            <DeliveryDetailsFormForBuyNow
              delivery={delivery}
              setDelivery={chooseDelivery}
              paymentMethod={paymentMethod}
              setPaymentMethod={setPaymentMethod}
              deliveryCharge={offerTotals.deliveryCharge}
              formik={formik}
              isOrderCreating={isCreatingOrder}
              totalProductPrice={totalProductPrice}
              totalDiscount={totalDiscount}
              couponDetails={couponData}
              couponDiscount={couponDiscount}
              offerDiscount={offerTotals.offerDiscount}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AddToCartModal;
