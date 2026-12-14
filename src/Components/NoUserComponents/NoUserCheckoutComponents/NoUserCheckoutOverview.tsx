"use client";
import { playOrderErrorSound } from "@/Components/utils/orderErrorSound";
import { useOfferTotals } from "@/hooks/useActiveOffers";
import CheckoutOrOrderedProducts from "@/Components/ReusableComponents/CheckoutOrOrderedProducts/CheckoutOrOrderedProducts";
import CartSummery from "@/Components/ReusableComponents/CheckoutPageComponents/CartSummery";
import DeliveryDetailsForm from "@/Components/ReusableComponents/CheckoutPageComponents/DeliveryDetailsForm";
import { divisionsWithDistrict } from "@/Components/utils/divisionData";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleProductOfOrderOrCheckout } from "@/Types/public-types";
import { gtmDataLayerDataPass } from "@/lib/gtm";
import { getCouponDetailsApi } from "@/services/checkoutServices";
import { useReferralAndPoints } from "@/hooks/useReferralAndPoints";
import {
  calculateCouponDiscount,
  getCouponValidationError,
} from "@/utils/couponDiscount";
import {
  createNewIncompleteOrderApi,
  createNewOrderWithoutUserApi,
} from "@/services/orderServices";
import {
  clearBongobotikaProducts,
  resolveCreatedFrom,
} from "@/Components/utils/bongobotikaOrigin";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useAutoDeliveryZone } from "@/hooks/useAutoDeliveryZone";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import * as Yup from "yup";
import Cookies from "js-cookie";
import { v4 as uuidv4 } from "uuid";

const NoUserCheckoutOverview = () => {
  const router = useRouter();
  const sessionId = Cookies.get("sessionId");
  const {
    localCheckoutItems,
    handleClearLocalCart,
    handleClearLocalCheckout,
  }: ContextDataType = useContext(LocalDataContext);
  const [districts, setDistricts] = useState<string[]>([]);
  const [deliveryCharge, setDeliveryCharge] = useState<number>(150);
  const [totalQuantity, setTotalQuantity] = useState<number>(0);
  const [totalProductPrice, setTotalProductPrice] = useState<number>(0);
  const [totalDiscount, setTotalDiscount] = useState<number>(0);
  const [delivery, setDelivery] = useState<string>("inside dhaka");
  // Moves the default to "outside dhaka" when the visitor's IP places them
  // outside the city. `chooseDelivery` is what the form gets: picking a zone by
  // hand marks it as theirs and stops the lookup from overriding it.
  const chooseDelivery = useAutoDeliveryZone(setDelivery);
  const [paymentMethod, setPaymentMethod] = useState<string>("COD");
  const [isCreatingOrder, setIsCreatingOrder] = useState<boolean>(false);
  const [couponCode, setCouponCode] = useState<string>("");
  const [isApiEnabled, setIsApiEnabled] = useState<boolean>(false);
  const [orderPlacedSuccessfully, setOrderPlacedSuccessfully] =
    useState<boolean>(false);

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
        createdFrom: resolveCreatedFrom(
          (localCheckoutItems ?? []).map((product: any) => product?._id),
          "website",
        ),
        userIpAddress: localStorage.getItem("ip_address") ?? "not-found",
        customerSource: localStorage.getItem("utm_source") ?? "not-found",
        signUpMethod: "none",
        signUpBy: "from order",
        couponDiscount: couponDiscount,
        coupon: {
          couponDetails: isCouponApplicable ? couponData?.result?._id : null,
          couponCreatorDetails: isCouponApplicable
            ? couponData?.result?.userDetails
            : null,
          couponCode: isCouponApplicable
            ? couponData?.result?.couponCode
            : null,
          discount: couponDiscount || null,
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
        products: (localCheckoutItems ?? []).map((product: any) => {
          return {
            productId: product?._id,
            quantity: product.quantity,
          };
        }),
        userSubmittedAmount: values.paidAmount ?? 0,
        sessionId: sessionId,
        // The server recomputes these offers from its own prices and clock.
        applyOffers: true,
        // Referral code only — points need a logged-in account.
        ...wallet.orderFields,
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

  const { api: linkedProductApi, getKey: linkedProductGetKey } =
    getCouponDetailsApi(couponCode);
  const {
    data: couponData,
    isLoading,
    refetch,
  } = useQuery(linkedProductGetKey(), linkedProductApi, {
    enabled: isApiEnabled,
    refetchOnWindowFocus: false,
  });

  // Derived rather than stored, so the discount can never go stale against a
  // subtotal that changed after the coupon was applied.
  const subTotal = totalProductPrice - totalDiscount;
  const couponDiscount = calculateCouponDiscount(couponData, subTotal);
  const couponValidationError = getCouponValidationError(couponData, subTotal);
  const isCouponApplicable =
    Boolean(couponData?.result?._id) && !couponValidationError;
  const offerTotals = useOfferTotals(localCheckoutItems ?? [], deliveryCharge);
  const wallet = useReferralAndPoints({
    base: subTotal - offerTotals.offerDiscount,
    couponDiscount,
    isLoggedIn: false,
    phone: formik.values.phone,
  });

  const { api: CreateOrderWithoutUserApi } = createNewOrderWithoutUserApi();

  const { mutateAsync: createNewOrderMutedAsync } = useMutation(
    CreateOrderWithoutUserApi,
    {
      onSuccess: (data, order) => {
        setIsCreatingOrder(false);
        clearBongobotikaProducts(
          (order?.products ?? []).map((product: any) => product.productId),
        );

        // VERY IMPORTANT → stop incomplete order API
        setOrderPlacedSuccessfully(true);

        // Clear local storage/cart immediately
        handleClearLocalCart();
        handleClearLocalCheckout();

        // Reset session
        Cookies.remove("sessionId");
        const newSessionId = uuidv4();
        Cookies.set("sessionId", newSessionId);

        router.push(ROUTES.SUCCESS(data?.result?.orderId));
      },
      onError: (error: any) => {
        setIsCreatingOrder(false);
        playOrderErrorSound();
        // Referral problems come back as 400 with a readable reason.
        const reason = error?.response?.data?.message;
        if (error?.response?.status === 400 && reason) toast.error(reason);
      },
    },
  );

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
    // STOP if final order already placed
    if (orderPlacedSuccessfully) return;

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
        products: (localCheckoutItems ?? []).map((product: any) => ({
          productDetails: product?._id,
          quantity: product.quantity,
        })),
      };

      // Only create incomplete order if valid and final order not created
      if (
        orderData.name &&
        orderData.phoneNumber &&
        orderData.phoneNumber.length >= 11 &&
        !orderPlacedSuccessfully &&
        localCheckoutItems?.length > 0
      ) {
        createIncompleteOrderMutedAsync(orderData);
      }
    }, 800);

    return () => clearTimeout(handler);
  }, [
    formik.values.name,
    formik.values.phone,
    formik.values.deliveryAddress,
    formik.values.note,
    localCheckoutItems,
    orderPlacedSuccessfully,
  ]);

  useEffect(() => {
    if (localCheckoutItems) {
      let quantity = 0;
      let price = 0;
      let discount = 0;
      localCheckoutItems?.map((singleItem: SingleProductOfOrderOrCheckout) => {
        ((quantity += singleItem.quantity),
          (price += singleItem.price * singleItem.quantity));
        discount +=
          (singleItem.price - singleItem.discountPrice) * singleItem.quantity;
      });
      setTotalQuantity(quantity);
      setTotalProductPrice(price);
      setTotalDiscount(discount);
      if (localCheckoutItems?.length) {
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
          items: localCheckoutItems
            ? localCheckoutItems?.map((single: any) => {
                return {
                  item_id: single?.id,
                  item_name: single?.name,
                  price: single?.discountPrice,
                  item_brand: single?.brand,
                  item_category: single?.productCategory,
                  item_quantity: single?.quantity,
                  // slug: single?.slug,
                  sku: single?.id?.replace(/^[A-Z]+-/, ""),
                };
              })
            : null,
        };
        gtmDataLayerDataPass(fakeData);
      }
    }
  }, [localCheckoutItems]);

  useEffect(() => {
    const val = divisionsWithDistrict.find(
      (si: any) => si.division === formik.values.division,
    )?.districts;

    setDistricts(val || []);
  }, [formik?.values.division]);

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
  }, [localCheckoutItems]);

  return (
    <div className="mt-2 pb-28 md:pb-0">
      <div className="flex flex-col gap-4 md:flex-row md:items-start">
        {/* Left Part: User Details */}
        <DeliveryDetailsForm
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
          walletDiscount={wallet.walletDiscount}
        />

        {/* Right Part: Order Details and Payment */}
        {/*  */}
        <CartSummery
          totalQuantity={totalQuantity}
          totalProductPrice={totalProductPrice}
          totalDiscount={totalDiscount}
          deliveryCharge={offerTotals.deliveryCharge}
          formik={formik}
          isOrderCreating={isCreatingOrder}
          couponCode={couponCode}
          setCouponCode={setCouponCode}
          setIsApiEnabled={setIsApiEnabled}
          refetch={refetch}
          couponDetails={couponData}
          couponDiscount={couponDiscount}
          couponValidationError={couponValidationError}
          offerTotals={offerTotals}
          wallet={wallet}
        />
      </div>
      <div>
        <CheckoutOrOrderedProducts products={localCheckoutItems} />
      </div>
    </div>
  );
};

export default NoUserCheckoutOverview;
