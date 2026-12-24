"use client";
import { taka } from "@/Components/CartComponents/CartView";
import cart from "@/Components/CartComponents/CartView.module.css";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleOrderDetails } from "@/Types/orderTypes";
import { SingleProductOfOrderOrCheckout } from "@/Types/public-types";
import { gtmDataLayerDataPass } from "@/lib/gtm";
import { displayFont } from "@/utils/displayFont";
import { orderDate } from "@/utils/orderDates";
import Image from "next/image";
import Link from "next/link";
import { useContext, useEffect, useRef, useState } from "react";
import ReactDOMServer from "react-dom/server";
import AdvancePaymentCard from "./AdvancePaymentCard";
import CelebrationConfettiAnimation from "./CelebrationConfettiAnimation";
import styles from "./OrderSuccess.module.css";
import SingleOrderHtmlInvoice from "./SingleOrderHtmlInvoice";
import SuccessOrderDetailsViewer from "./SuccessOrderDetailsViewer";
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
          orderDetails?.zipCode ||
          userHeaderDetails?.userDetails?.zipCode ||
          "",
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

  const photos = (orderDetails?.products ?? [])
    .map((product) => product.mainImageUrl || product.image)
    .filter(Boolean)
    .slice(0, 3);
  const toPay = orderDetails?.dueAmount ?? orderDetails?.totalAmount ?? 0;

  return (
    <div data-fits-content className="relative pb-4 pt-4 lg:pt-5">
      <CelebrationConfettiAnimation />

      <section
        aria-labelledby="order-placed"
        className={`${cart.summary} ${styles.hero} relative`}
      >
        {photos.length ? (
          <div className={styles.photos}>
            {photos.map((photo, index) => (
              <div key={index} className={styles.photo}>
                <Image
                  src={generateProductImage(photo)}
                  alt=""
                  fill
                  priority={index === 0}
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover object-[50%_18%]"
                />
              </div>
            ))}
          </div>
        ) : null}
        <div className={styles.text}>
          <span aria-hidden className={styles.stamp}>
            <svg viewBox="0 0 24 24" width="30" height="30" fill="none">
              <path
                pathLength="1"
                d="m5 12.8 4.6 4.6L19 7.4"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <h1
            id="order-placed"
            className={`${displayFont.className} m-0 mt-6 text-[34px] font-semibold leading-tight text-[#f9e7c4] md:text-[44px]`}
          >
            Your order is placed
          </h1>
          <p className="m-0 mt-3 text-[17px] leading-7 text-[#f7e3e8] md:text-lg">
            ধন্যবাদ, আপনার অর্ডারটি আমরা পেয়েছি।
          </p>

          <dl className={styles.facts}>
            <div>
              <dt>Order number</dt>
              <dd>{orderDetails?.orderId}</dd>
            </div>
            <div>
              <dt>Placed on</dt>
              <dd>{orderDate(orderDetails?.createdAt)}</dd>
            </div>
            <div>
              <dt>{toPay > 0 ? "To pay" : "Payment"}</dt>
              <dd>{toPay > 0 ? taka(toPay) : "Paid in full"}</dd>
            </div>
          </dl>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleDownload}
              disabled={!pdfUrl}
              className={`${cart.gold} flex px-8 sm:min-w-[230px]`}
            >
              <svg
                viewBox="0 0 20 20"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M10 3v9.5m-3.8-3.7L10 12.5l3.8-3.7M3.5 16.5h13" />
              </svg>
              {pdfDownloadButtonLoader
                ? "Downloading"
                : pdfUrl
                  ? "Download invoice"
                  : "Preparing invoice"}
            </button>
            <Link
              href={
                accessToken
                  ? ROUTES.DASHBOARD.ORDERS.HOME
                  : `${ROUTES.TRACK_ORDER}?orderId=${orderDetails?.orderId}`
              }
              className={`${cart.ghost} flex min-h-[58px] px-8`}
            >
              {accessToken ? "My orders" : "Track order"}
            </Link>
          </div>
        </div>
      </section>

      {/* `grid-cols-1` caps the column at the container, so a long product name
          can't push it past a phone's screen. On a phone the order comes first,
          the optional payment after it. */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2 xl:gap-6">
        <SuccessOrderDetailsViewer orderDetails={orderDetails} />
        {/* Optional advance payment by bKash / Nagad / bank transfer */}
        <AdvancePaymentCard
          orderId={orderDetails?.orderId}
          deliveryCharge={orderDetails?.deliveryCharge}
          totalAmount={orderDetails?.totalAmount}
        />
      </div>
    </div>
  );
};

export default OrderSuccessOverview;
