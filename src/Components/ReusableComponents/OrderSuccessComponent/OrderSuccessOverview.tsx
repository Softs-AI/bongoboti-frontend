"use client";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleOrderDetails } from "@/Types/orderTypes";
import { SingleProductOfOrderOrCheckout } from "@/Types/public-types";
import { gtmDataLayerDataPass } from "@/lib/gtm";
import Link from "next/link";
import { useContext, useEffect, useRef, useState } from "react";
import ReactDOMServer from "react-dom/server";
import AdvancePaymentCard from "./AdvancePaymentCard";
import CelebrationConfettiAnimation from "./CelebrationConfettiAnimation";
// import CelebrationRibbonsFromBoxAnimation from "./CelebrationRibbonsFromBoxAnimation";
import SingleOrderHtmlInvoice from "./SingleOrderHtmlInvoice";
import SuccessOrderDetailsViewer from "./SuccessOrderDetailsViewer";
import SuccessSparkleAnimation from "./SuccessSparkleAnimation";
import { deleteIncompleteOrdersByPhoneNumberApi } from "@/services/orderServices";
import { useMutation } from "@tanstack/react-query";

interface Props {
  orderDetails: SingleOrderDetails;
  accessToken?: string;
}

const OrderSuccessOverview = ({ orderDetails, accessToken }: Props) => {
  const {
    userHeaderDetails,
    shopSettings,
    handleClearLocalCart,
    handleClearLocalCheckout,
  }: ContextDataType = useContext(LocalDataContext);
  const [pdfDownloadButtonLoader, setPdfDownloadButtonLoader] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const hasClearedLocalDataRef = useRef(false);

  useEffect(() => {
    if (hasClearedLocalDataRef.current) return;
    hasClearedLocalDataRef.current = true;
    handleClearLocalCart?.();
    handleClearLocalCheckout?.();
  }, [handleClearLocalCart, handleClearLocalCheckout]);

  const { api: DeleteIncompleteOrdersByPhoneNumberApi } =
    deleteIncompleteOrdersByPhoneNumberApi();

  const { mutateAsync: deleteIncompleteOrdersByPhoneNumberMutedAsync } =
    useMutation({
      mutationFn: DeleteIncompleteOrdersByPhoneNumberApi,
    });

  useEffect(() => {
    if (orderDetails?.products?.length) {
      const fakeData = {
        event: "purchase",
        url: window.location.href,
        value: orderDetails?.totalAmount,
        order_id: orderDetails?.orderId,
        user_log_in_status: userHeaderDetails?.userDetails?.name
          ? "logged in"
          : "not logged in",
        user_id: orderDetails?.userId ?? "",
        user_name: orderDetails?.name ?? "",
        user_phone_number: orderDetails?.phoneNumber ?? "",
        // Checkout leaves email, zip, district and division optional, so
        // each falls back to the account; gtm.ts then reads the district from
        // the delivery address, and the server fills whatever is left.
        user_email:
          orderDetails?.email || userHeaderDetails?.userDetails?.email || "",
        user_zip:
          orderDetails?.zipCode || userHeaderDetails?.userDetails?.zipCode || "",
        user_district:
          orderDetails?.district ||
          userHeaderDetails?.userDetails?.district ||
          "",
        user_division:
          orderDetails?.division ||
          userHeaderDetails?.userDetails?.division ||
          "",
        user_address: orderDetails?.deliveryAddress ?? "",
        items: orderDetails?.products
          ? orderDetails?.products?.map(
              (single: SingleProductOfOrderOrCheckout) => {
                return {
                  item_id: single?.productId,
                  item_name: single?.name,
                  price: single?.discountPrice,
                  item_brand: single?.brand,
                  item_category: single?.productCategory,
                  item_quantity: single?.quantity,
                  sku: single?.productId?.replace(/^[A-Z]+-/, ""),
                };
              },
            )
          : null,
      };
      gtmDataLayerDataPass(fakeData);
      const handleDeleteIncompleteOrdersByPhoneNumber = async () => {
        const phoneNumber = orderDetails?.phoneNumber;
        try {
          await deleteIncompleteOrdersByPhoneNumberMutedAsync({
            phoneNumber: phoneNumber,
          });
        } catch (error) {
          console.log(error);
        }
      };
      handleDeleteIncompleteOrdersByPhoneNumber();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderDetails]);

  useEffect(() => {
    async function generateInvoice() {
      if (!orderDetails?._id) return;

      const url = await generateInvoiceDirect();
      if (url) setPdfUrl(url);
    }

    generateInvoice();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderDetails]);

  const handleDownload = () => {
    if (!pdfUrl) return;
    setPdfDownloadButtonLoader(true);
    const link = document.createElement("a");
    link.href = pdfUrl;
    link.download = `Invoice-${orderDetails?.orderId}.pdf`;
    link.click();
    setPdfDownloadButtonLoader(false);
  };

  const generateInvoiceDirect = async (): Promise<string | null> => {
    if (!orderDetails) return null;

    const htmlString = ReactDOMServer.renderToString(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (
        <SingleOrderHtmlInvoice
          order={orderDetails}
          shopSettings={shopSettings}
        />
      ) as any,
    );

    const temp = document.createElement("div");
    temp.style.position = "fixed";
    temp.style.left = "-9999px";
    temp.style.top = "0";
    temp.style.width = "850px";
    temp.style.background = "#fff";
    temp.style.padding = "10px";
    temp.style.boxSizing = "border-box";
    temp.innerHTML = htmlString;

    document.body.appendChild(temp);

    const pdfUrl = await generatePdfFromElement(temp);

    document.body.removeChild(temp);

    return pdfUrl;
  };

  const generatePdfFromElement = async (
    element: HTMLElement,
  ): Promise<string | null> => {
    if (!element) return null;

    const html2canvas = (await import("html2canvas")).default;
    const { jsPDF: JSPDF } = await import("jspdf");

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
    });

    const imgData = canvas.toDataURL("image/png");

    const pdf = new JSPDF("p", "pt", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

    const pdfBlob = pdf.output("blob");
    return URL.createObjectURL(pdfBlob);
  };

  return (
    <div className="relative min-h-[80vh] px-4 py-10">
      <SuccessSparkleAnimation />
      <CelebrationConfettiAnimation />
      {/* <CelebrationRibbonsFromBoxAnimation /> */}

      {/*
        One column on a phone, two from `lg` up.
        The advance-payment card is first in the DOM on purpose: on a phone that
        puts the invoice buttons, then the payment options, then the order
        details — a customer who wants to pay now should not have to scroll past
        a product list to find the numbers. On a desktop the same order becomes
        the left column, so both panels sit at the top of the viewport and
        neither needs scrolling to be seen.
      */}
      <div className="relative z-10 mx-auto w-full max-w-[520px] lg:max-w-[1040px]">
        {/* Success Header */}
        <div className="mx-auto flex max-w-[520px] flex-col items-center gap-4 pb-2 text-center">
          <SuccessIcon />
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
            Order Placed Successfully!
          </h1>
          <p className="text-sm text-gray-500">
            Thank you for your order. We&apos;ll start processing it right away.
          </p>
          <span className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary">
            Order ID: {orderDetails?.orderId}
          </span>
        </div>
        <div className="mx-auto my-2 flex max-w-[520px] flex-col gap-3 sm:flex-row">
          <button
            onClick={handleDownload}
            disabled={!pdfUrl}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            {pdfDownloadButtonLoader
              ? "Downloading..."
              : !pdfUrl
                ? "Preparing Invoice..."
                : "Download Invoice"}
          </button>
          {accessToken && (
            <Link
              href={ROUTES.DASHBOARD.ORDERS.HOME}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
            >
              My Orders
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            </Link>
          )}
        </div>

        {/*
          `grid-cols-1` is load-bearing, not redundant. A bare `grid` sizes its
          one implicit column to the widest content that refuses to shrink —
          and the order details truncate long product names with
          `white-space: nowrap`, whose "can't shrink" width is the whole name.
          That pushed the column past the screen on phones, the browser zoomed
          out to fit it, and the centred header above appeared shifted left.
          `grid-cols-1` is `minmax(0, 1fr)`, which caps the column at the
          container instead.
        */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
          {/* Optional advance payment by bKash / Nagad / bank transfer */}
          <AdvancePaymentCard
            orderId={orderDetails?.orderId}
            deliveryCharge={orderDetails?.deliveryCharge}
            totalAmount={orderDetails?.totalAmount}
          />

          {/* Main Card */}
          <SuccessOrderDetailsViewer orderDetails={orderDetails} />
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessOverview;

const SuccessIcon = () => {
  return (
    <div className="relative">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#8a1538] to-[#f3b6c6] shadow-lg shadow-[#f3b6c6]/30">
        <svg
          className="h-10 w-10 text-white"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={3}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 13l4 4L19 7"
          />
        </svg>
      </div>
      <div className="absolute -right-1 -top-1 h-5 w-5 rounded-full bg-green-400 ring-4 ring-white" />
    </div>
  );
};
