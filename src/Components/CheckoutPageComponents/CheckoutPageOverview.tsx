"use client";
import { playOrderErrorSound } from "@/Components/utils/orderErrorSound";
import { useOfferTotals } from "@/hooks/useActiveOffers";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleProductOfOrderOrCheckout } from "@/Types/public-types";
import { gtmDataLayerDataPass } from "@/lib/gtm";
import {
  calculateCouponDiscount,
  getCouponValidationError,
} from "@/utils/couponDiscount";
import {
  getCheckoutApi,
  getCouponDetailsApi,
} from "@/services/checkoutServices";
import { createNewOrderApi } from "@/services/orderServices";
import {
  clearBongobotikaProducts,
  resolveCreatedFrom,
} from "@/Components/utils/bongobotikaOrigin";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { invalidateUserData } from "@/services/invalidateUserData";
import { useAutoDeliveryZone } from "@/hooks/useAutoDeliveryZone";
import { useReferralAndPoints } from "@/hooks/useReferralAndPoints";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import * as Yup from "yup";
import CheckoutOrOrderedProducts from "../ReusableComponents/CheckoutOrOrderedProducts/CheckoutOrOrderedProducts";
import CartSummery from "../ReusableComponents/CheckoutPageComponents/CartSummery";
import DeliveryDetailsForm from "../ReusableComponents/CheckoutPageComponents/DeliveryDetailsForm";
import { divisionsWithDistrict } from "../utils/divisionData";
interface Props {
  accessToken: string;
}

const CheckoutPageOverview = ({ accessToken }: Props) => {
  const { userHeaderDetails }: ContextDataType = useContext(LocalDataContext);
  const router = useRouter();
  const queryClient = useQueryClient();
  const [districts, setDistricts] = useState<string[]>([]);
  const [deliveryCharge, setDeliveryCharge] = useState<number>(150);
  const [totalQuantity, setTotalQuantity] = useState<number>(0);
  const [totalProductPrice, setTotalProductPrice] = useState<number>(0);
  const [totalDiscount, setTotalDiscount] = useState<number>(0);
  const [delivery, setDelivery] = useState<string>("inside dhaka");
  // See NoUserCheckoutOverview — same IP-based default, same manual override.
  const chooseDelivery = useAutoDeliveryZone(setDelivery);
  const [paymentMethod, setPaymentMethod] = useState<string>("COD");
  const [isCreatingOrder, setIsCreatingOrder] = useState<boolean>(false);
  const [couponCode, setCouponCode] = useState<string>("");
  const [isApiEnabled, setIsApiEnabled] = useState<boolean>(false);

  const { api: linkedProductApi, getKey: linkedProductGetKey } =
    getCouponDetailsApi(couponCode);
  const { data: couponData, refetch } = useQuery(
    linkedProductGetKey(),
    linkedProductApi,
    {
      enabled: isApiEnabled,
      refetchOnWindowFocus: false,
    },
  );

  // Derived rather than stored, so the discount can never go stale against a
  // subtotal that changed after the coupon was applied.
  const subTotal = totalProductPrice - totalDiscount;
  const couponDiscount = calculateCouponDiscount(couponData, subTotal);
  const couponValidationError = getCouponValidationError(couponData, subTotal);
  const isCouponApplicable =
    Boolean(couponData?.result?._id) && !couponValidationError;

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
      const products = checkout?.result.products.map((product: any) => {
        return {
          productId: product?.productId,
          quantity: product.quantity,
        };
      });
      const orderData = {
        name: values.name,
        phoneNumber: values.phone,
        email: values.email,
        division: values.division || userHeaderDetails?.userDetails?.division,
        district: values.district || userHeaderDetails?.userDetails?.district,
        deliveryAddress: values.deliveryAddress,
        delivery: delivery,
        paymentMethod: paymentMethod,
        bkashNumber: values.bkashAccount,
        transactionId: values.transactionId,
        orderStatus: "Pending",
        orderType: "auto",
        createdBy: "user",
        createdFrom: resolveCreatedFrom(
          (products ?? []).map((product: any) => product.productId),
          "website",
        ),
        userIpAddress: localStorage.getItem("ip_address") ?? "not-found",
        customerSource: localStorage.getItem("utm_source") ?? "not-found",
        zipCode: values.zipCode,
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
            image: userHeaderDetails?.userDetails?.profilePicture,
            time: new Date(),
            message: values.note,
          },
        ],
        products,
        userSubmittedAmount: values.paidAmount ?? 0,
        // The server recomputes these offers from its own prices and clock.
        applyOffers: true,
        // Referral code / points to redeem; the server works out the amounts.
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

  const { api: CreateOrderApi } = createNewOrderApi();

  const { mutateAsync: createNewOrderMutedAsync } = useMutation(
    CreateOrderApi,
    {
      onSuccess: (data, order) => {
        setIsCreatingOrder(false);
        clearBongobotikaProducts(
          (order?.products ?? []).map((product: any) => product.productId),
        );
        invalidateUserData(queryClient);
        queryClient.invalidateQueries({ queryKey: ["getMyWalletApi"] });
        router.push(ROUTES.SUCCESS(data?.result?.orderId));
      },
      onError: (error: any) => {
        setIsCreatingOrder(false);
        playOrderErrorSound();
        // Referral / points problems come back as 400 with a readable reason.
        const reason = error?.response?.data?.message;
        if (error?.response?.status === 400 && reason) toast.error(reason);
      },
    },
  );

  const { api, getKey } = getCheckoutApi();
  const { data: checkout, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    // The app-wide default caches every query forever and never refetches on
    // mount, which made this page show whichever checkout was loaded first —
    // not the one the visitor just created from the cart, a Buy Now button or
    // the added-to-cart prompt. Dropping it on leave and fetching on every
    // visit covers all of those entry points here, in the one place it's read.
    cacheTime: 0,
    refetchOnMount: "always",
    enabled: accessToken ? true : false,
    onSuccess(data) {
      let quantity = 0;
      let price = 0;
      let discount = 0;
      data.result?.products?.map(
        (singleItem: SingleProductOfOrderOrCheckout) => {
          ((quantity += singleItem.quantity),
            (price += singleItem.price * singleItem.quantity));
          discount +=
            (singleItem.price - singleItem.discountPrice) * singleItem.quantity;
        },
      );
      setTotalQuantity(quantity);
      setTotalProductPrice(price);
      setTotalDiscount(discount);
      if (data?.result?.products?.length) {
        const fakeData = {
          event: "initiate_checkout",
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
          items: data?.result?.products
            ? data?.result?.products?.map(
                (single: SingleProductOfOrderOrCheckout) => {
                  return {
                    item_id: single?.productId,
                    item_name: single?.name,
                    price: single?.discountPrice,
                    item_brand: single?.brand,
                    item_category: single?.productCategory,
                    item_quantity: single?.quantity,
                    // slug: single?.slug,
                    sku: single?.productId?.replace(/^[A-Z]+-/, ""),
                  };
                },
              )
            : null,
        };
        gtmDataLayerDataPass(fakeData);
      }
    },
  });

  const offerTotals = useOfferTotals(
    checkout?.result?.products ?? [],
    deliveryCharge,
  );

  const wallet = useReferralAndPoints({
    base: subTotal - offerTotals.offerDiscount,
    couponDiscount,
    isLoggedIn: Boolean(accessToken),
  });

  useEffect(() => {
    const val = divisionsWithDistrict.find(
      (si) => si.division === formik.values.division,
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
    if (userHeaderDetails?.userDetails) {
      formik.setFieldValue("name", userHeaderDetails?.userDetails?.name);
      formik.setFieldValue(
        "phone",
        userHeaderDetails?.userDetails?.mobileNumber,
      );
      formik.setFieldValue("email", userHeaderDetails?.userDetails?.email);
      formik.setFieldValue(
        "deliveryAddress",
        userHeaderDetails?.userDetails?.deliveryAddress,
      );
      formik.setFieldValue("zipCode", userHeaderDetails?.userDetails?.zipCode);
      formik.setFieldValue(
        "district",
        userHeaderDetails?.userDetails?.district,
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userHeaderDetails?.userDetails]);

  return (
    <div className="mt-2 pb-28 md:pb-0">
      <div className="flex flex-col gap-4 md:flex-row md:items-start">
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
        <CheckoutOrOrderedProducts products={checkout?.result?.products} />
      </div>
    </div>
  );
};

export default CheckoutPageOverview;
