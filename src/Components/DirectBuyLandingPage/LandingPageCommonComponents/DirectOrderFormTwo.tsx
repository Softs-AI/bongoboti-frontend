"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import {
  maximumQuantityModal,
  minimumQuantityModal,
} from "@/Components/utils/commonModal";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleProductDetailsType } from "@/Types/productTypes";
import { gtmDataLayerDataPass } from "@/lib/gtm";
import { createNewOrderWithoutUserApi } from "@/services/orderServices";
import GetCustomerTrackUTMSource from "@/utils/CustomerPlatformSourceTrack";
import { useMutation } from "@tanstack/react-query";
import { useFormik } from "formik";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import * as Yup from "yup";

interface Props {
  productDetails: SingleProductDetailsType;
}

const DirectOrderFormTwo = ({ productDetails }: Props) => {
  const router = useRouter();
  const {
    localCheckoutItems,
    userHeaderDetails,
    shopSettings,
  }: ContextDataType = useContext(LocalDataContext);
  const [quantity, setQuantity] = useState<number>(1);
  const [isCreatingOrder, setIsCreatingOrder] = useState<boolean>(false);
  const [deliveryCharge, setDeliveryCharge] = useState<number>(150);
  const [delivery, setDelivery] = useState<string>("inside dhaka");
  const [paymentMethod, setPaymentMethod] = useState<string>("COD");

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
      };
      localStorage.setItem("userDetails", JSON.stringify(userDetails));

      const orderData = {
        name: values.name,
        phoneNumber: values.phone,
        email: values.email,
        deliveryAddress: values.deliveryAddress,
        delivery: delivery,
        paymentMethod: paymentMethod,
        bkashNumber: values.bkashAccount,
        transactionId: values.transactionId,
        orderStatus: "Pending",
        orderType: "auto",
        createdBy: "user",
        createdFrom: "landing page",
        userIpAddress: localStorage.getItem("ip_address") ?? "not-found",
        customerSource: localStorage.getItem("utm_source") ?? "not-found",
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
            productId: productDetails?._id,
            quantity: quantity,
          },
        ],
        userSubmittedAmount: values.paidAmount ?? 0,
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

  const { api: CreateOrderWithoutUserApi } = createNewOrderWithoutUserApi();
  const { mutateAsync: createNewOrderMutedAsync } = useMutation(
    CreateOrderWithoutUserApi,
    {
      onSuccess: (data) => {
        setIsCreatingOrder(false);
        router.push(ROUTES.SUCCESS(data?.result?.orderId ?? data?.result?._id));
      },
      onError: () => {
        setIsCreatingOrder(false);
      },
    },
  );

  useEffect(() => {
    if (shopSettings?.isFreeDeliveryOn) {
      setDeliveryCharge(0);
    } else {
      const deliveryChargeFromData = shopSettings?.deliveryCharges?.find(
        (sin) => sin._id === delivery,
      );
      setDeliveryCharge(Number(deliveryChargeFromData?.amount));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [delivery]);

  useEffect(() => {
    if (shopSettings?.isFreeDeliveryOn) {
      setDelivery("free");
    } else {
      setDelivery(shopSettings?.deliveryCharges[0]?._id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shopSettings]);

  useEffect(() => {
    if (userHeaderDetails?.userDetails) {
      formik.setFieldValue("name", userHeaderDetails?.userDetails?.name);
      formik.setFieldValue(
        "phone",
        userHeaderDetails?.userDetails?.mobileNumber,
      );
      formik.setFieldValue(
        "deliveryAddress",
        userHeaderDetails?.userDetails?.deliveryAddress,
      );
    } else {
      const loc = localStorage.getItem("userDetails");
      const userDetails = loc && JSON.parse(loc);
      if (userDetails) {
        formik.setFieldValue("name", userDetails?.name);
        formik.setFieldValue("phone", userDetails?.phone);
        formik.setFieldValue("deliveryAddress", userDetails?.deliveryAddress);
        formik.setFieldValue("note", userDetails?.note);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localCheckoutItems]);

  useEffect(() => {
    if (productDetails) {
      const props = {
        event: "initiate_checkout",
        value: productDetails?.discountPrice,
        user_id: "",
        user_name: "",
        user_phone_number: "",
        user_email: "",
        user_zip: "",
        user_district: "",
        user_log_in_status: "not logged in",
        items: [
          {
            item_id: productDetails?.id,
            item_name: productDetails?.name,
            price: productDetails?.discountPrice,
            item_brand: productDetails?.brand,
            item_category: productDetails?.productCategory,
            slug: productDetails?.slug,
            sku: productDetails?.id?.replace(/^[A-Z]+-/, ""),
          },
        ],
      };
      gtmDataLayerDataPass(props);
    }
  }, [productDetails]);

  const totalPrice = productDetails?.discountPrice * quantity + deliveryCharge;

  return (
    <section
      id="checkout-section"
      className="rounded-xl border-2 border-[#026254] bg-white py-4 md:py-16"
    >
      <div className="mx-auto max-w-5xl px-4 md:px-6">
        <h2 className="mb-8 text-center text-2xl font-bold md:text-3xl">
          অর্ডার করতে নিচের{" "}
          <span className="text-emerald-600">ফর্ম পূরণ করুন</span>
        </h2>

        <form
          onSubmit={formik.handleSubmit}
          className="grid grid-cols-1 gap-8 md:grid-cols-2"
        >
          {/* Billing & Shipping Form */}
          <div className="space-y-4">
            <h3 className="mb-4 text-xl font-semibold">Billing & Shipping</h3>

            <div>
              <label className="mb-1 block text-sm font-medium">
                আপনার নাম <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                placeholder="নাম লিখুন..."
                className="w-full rounded-md border border-gray-300 px-4 py-2 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                required
              />
              {formik.errors.name && formik.touched.name && (
                <p className="mt-1 text-xs text-red-600">
                  {formik.errors.name}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                আপনার ফোন নাম্বার <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formik.values.phone}
                onChange={formik.handleChange}
                placeholder="মোবাইল নাম্বার (১১ ডিজিট): 01XXXXXXXXX"
                className="w-full rounded-md border border-gray-300 px-4 py-2 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                required
                onKeyDown={(e) => {
                  if (
                    !/[\d\b]/.test(e.key) &&
                    !["ArrowLeft", "ArrowRight", "Backspace"].includes(e.key)
                  ) {
                    e.preventDefault();
                  }
                }}
              />
              {formik.errors.phone && formik.touched.phone && (
                <p className="mt-1 text-xs text-red-600">
                  {formik.errors.phone}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                আপনার সম্পূর্ণ ঠিকানা <span className="text-red-500">*</span>
              </label>
              <textarea
                id="deliveryAddress"
                name="deliveryAddress"
                value={formik.values.deliveryAddress}
                onChange={formik.handleChange}
                placeholder="ঠিকানা লিখুন..."
                rows={4}
                className="w-full rounded-md border border-gray-300 px-4 py-2 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                required
              />
              {formik.errors.deliveryAddress &&
                formik.touched.deliveryAddress && (
                  <p className="mt-1 text-xs text-red-600">
                    {formik.errors.deliveryAddress}
                  </p>
                )}
            </div>

            {/* <div>
              <label className="mb-1 block text-sm font-medium">
                আপনার দেশ <span className="text-red-500">*</span>
              </label>
              <div className="w-full rounded-md border border-gray-300 bg-gray-50 px-4 py-2">
                <strong>Bangladesh</strong>
              </div>
            </div> */}

            <div>
              <label className="mb-1 block text-sm font-medium">
                অর্ডার নোট (Optional)
              </label>
              <textarea
                id="note"
                name="note"
                value={formik.values.note}
                onChange={formik.handleChange}
                placeholder="অর্ডার নোট"
                rows={3}
                className="w-full rounded-md border border-gray-300 px-4 py-2 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <button
              type="submit"
              disabled={isCreatingOrder}
              className="w-full rounded-md bg-[#026254] px-6 py-3 font-semibold text-white transition-colors hover:bg-emerald-700 disabled:bg-gray-400"
            >
              অর্ডার করুন&nbsp;&nbsp;{totalPrice}৳&nbsp;
            </button>
          </div>

          {/* Product & Order Summary */}
          <div className="space-y-4">
            {/* Product Selection */}
            <div className="rounded-lg border p-4">
              <h3 className="mb-4 text-lg font-semibold">আপনার পণ্য</h3>

              <div className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 hover:bg-gray-50">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <Image
                      height={80}
                      width={80}
                      src={generateProductImage(productDetails?.mainImageUrl)}
                      alt={productDetails?.name}
                      className="h-20 w-20 rounded object-cover"
                    />
                    <div className="flex-1">
                      <div className="font-medium">{productDetails?.name}</div>
                      <div className="mt-1 font-semibold text-emerald-600">
                        {productDetails?.discountPrice} ৳
                        {productDetails?.price !==
                          productDetails?.discountPrice && (
                          <span className="ml-2 text-sm font-normal text-gray-500 line-through">
                            {productDetails?.price} ৳
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quantity Control */}
              <div className="mt-4 flex items-center gap-2">
                <label className="text-sm font-medium">পরিমাণ:</label>
                <div className="flex items-center rounded-md border">
                  <button
                    type="button"
                    onClick={() => {
                      if (quantity > 1) {
                        setQuantity(quantity - 1);
                      } else {
                        minimumQuantityModal();
                      }
                    }}
                    className="px-3 py-1 hover:bg-gray-100"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 1;
                      if (val > 5) {
                        maximumQuantityModal();
                        setQuantity(5);
                      } else {
                        setQuantity(Math.max(1, val));
                      }
                    }}
                    min="1"
                    max="5"
                    className="w-16 border-0 text-center focus:ring-0"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (quantity < 5) {
                        setQuantity(quantity + 1);
                      } else {
                        maximumQuantityModal();
                      }
                    }}
                    className="px-3 py-1 hover:bg-gray-100"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Shipping Options */}
            <div className="rounded-lg border p-4">
              <h3 className="mb-2 text-lg font-semibold">Shipping</h3>
              {!shopSettings?.isFreeDeliveryOn ? (
                <div className="mt-2 flex flex-col gap-2">
                  {shopSettings?.deliveryCharges?.map((location) => (
                    <label
                      className="inline-flex cursor-pointer items-center"
                      key={location._id}
                    >
                      <input
                        type="radio"
                        className="form-radio text-emerald-600 focus:ring-emerald-500"
                        name="delivery"
                        value={location._id}
                        onClick={() => setDelivery(location._id)}
                        checked={delivery === location._id}
                      />
                      <span className="ml-2 text-sm">
                        {location?.label} - {location.amount} ৳
                      </span>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-700">
                  সারা বাংলাদেশে সম্পূর্ণ ফ্রি ডেলিভারি
                </p>
              )}
            </div>

            {/* Order Summary */}
            <div className="rounded-lg border bg-gray-50 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-medium">Subtotal:</span>
                <span className="font-semibold">
                  {productDetails?.discountPrice * quantity} ৳
                </span>
              </div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-medium">Shipping:</span>
                <span className="font-semibold text-green-600">
                  {deliveryCharge === 0 ? "ফ্রি" : `${deliveryCharge} ৳`}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t pt-2">
                <span className="text-lg font-bold">Total:</span>
                <span className="text-lg font-bold text-emerald-600">
                  {totalPrice} ৳
                </span>
              </div>
            </div>

            {/* Payment Method */}
            <div className="rounded-lg border bg-gray-50 p-4">
              <h3 className="mb-2 text-lg font-semibold">Payment Method</h3>
              <label className="flex items-start gap-3">
                <input
                  type="radio"
                  name="payment_method"
                  value="COD"
                  checked={paymentMethod === "COD"}
                  onChange={() => setPaymentMethod("COD")}
                  className="mt-1"
                />
                <div>
                  <div className="font-medium">ক্যাশ অন ডেলিভারি</div>
                  <p className="mt-1 text-sm text-gray-600">
                    অনুগ্রহ করে 100% নিশ্চিত হয়ে অর্ডার করুন। আপনার একটি ফেইক
                    অর্ডারে আমাদের হালাল ব্যবসায় অনেক লোকসানের সম্মুখীন হতে
                    হয়।&quot;বান্দার হক নষ্টকারীকে আল্লাহ মাফ করেন না। যতক্ষণ
                    পর্যন্ত ওই বান্দা তা মাফ না করবেন&quot;
                  </p>
                </div>
              </label>
            </div>

            {/* Privacy Policy */}
            <div className="text-start text-xs text-gray-600">
              <span>
                Your personal data will be used to process your order, support
                your experience throughout this website, and for other purposes
                described in our
              </span>
              <Link
                href={ROUTES.PRIVACY_POLICY}
                className="ml-1 font-bold text-emerald-600 hover:underline"
              >
                Privacy policy
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isCreatingOrder}
              className="w-full rounded-md bg-[#026254] px-6 py-3 font-semibold text-white transition-colors hover:bg-emerald-700 disabled:bg-gray-400"
            >
              অর্ডার করুন&nbsp;&nbsp;{totalPrice}৳&nbsp;
            </button>
          </div>
        </form>
      </div>
      <GetCustomerTrackUTMSource />
    </section>
  );
};

export default DirectOrderFormTwo;
