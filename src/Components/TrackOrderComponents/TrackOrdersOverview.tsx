"use client";
import { Seal, taka } from "@/Components/CartComponents/CartView";
import cart from "@/Components/CartComponents/CartView.module.css";
import card from "@/Components/ReusableComponents/OrderSuccessComponent/OrderSuccess.module.css";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { SingleOrderDetails } from "@/Types/orderTypes";
import { displayFont } from "@/utils/displayFont";
import { orderDate } from "@/utils/orderDates";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useState, type ReactNode } from "react";
import { OrderUpdates } from "../OrderDetails/Tracking";
import SuccessOrderDetailsViewer from "../ReusableComponents/OrderSuccessComponent/SuccessOrderDetailsViewer";
import styles from "./TrackOrder.module.css";
import TrackingProgressStepper, {
  trackingHeadline,
} from "./TrackingProgressStepper";

interface Props {
  orderDetails?: SingleOrderDetails;
  orderId: string;
  phone: string;
  hideSearchBar?: boolean;
}

const SearchForm = ({ orderId, phone }: { orderId: string; phone: string }) => {
  const router = useRouter();
  const [typedId, setTypedId] = useState(orderId);
  const [typedPhone, setTypedPhone] = useState(phone);

  useEffect(() => {
    setTypedId(orderId);
    setTypedPhone(phone);
  }, [orderId, phone]);

  const isEmpty = !typedId.trim() && !typedPhone.trim();

  return (
    <form
      role="search"
      className={styles.search}
      onSubmit={(event) => {
        event.preventDefault();
        if (isEmpty) return;
        const query = new URLSearchParams();
        if (typedId.trim()) query.set("orderId", typedId.trim());
        if (typedPhone.trim()) query.set("phone", typedPhone.trim());
        router.push(`/track?${query}`);
      }}
    >
      <label>
        Order number
        <input
          type="text"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="BB-000000"
          value={typedId}
          onChange={(event) => setTypedId(event.target.value)}
        />
      </label>
      <label>
        Phone number
        <input
          type="tel"
          autoComplete="tel"
          placeholder="01XXXXXXXXX"
          value={typedPhone}
          onChange={(event) => setTypedPhone(event.target.value)}
        />
      </label>
      <button
        type="submit"
        disabled={isEmpty}
        className={`${cart.main} menu-arrow-host flex pl-7`}
      >
        Track
        <Seal />
      </button>
    </form>
  );
};

/** The burgundy card in its gold frame, with sarees at its right edge. */
const PhotoCard = ({
  photos,
  photoClass = "",
  children,
}: {
  photos: string[];
  photoClass?: string;
  children: ReactNode;
}) => (
  <section className={`${cart.summary} ${card.hero} relative`}>
    {photos.length ? (
      <div className={`${card.photos} ${photoClass}`}>
        {photos.map((photo, index) => (
          <div key={photo} className={card.photo}>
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
    <div className={card.text}>{children}</div>
  </section>
);

const TrackOrdersOverview = ({
  orderDetails,
  orderId,
  phone,
  hideSearchBar = false,
}: Props) => {
  const { categories }: ContextDataType = useContext(LocalDataContext);

  if (!orderDetails?.orderId) {
    const isSearched = Boolean(orderId || phone);
    return (
      <div data-fits-content className="pb-4 pt-4 lg:pt-5">
        <PhotoCard
          photos={(categories ?? [])
            .map((category) => category.imageUrl)
            .filter(Boolean)
            .slice(0, 3)}
        >
          <h1
            className={`${displayFont.className} m-0 text-[34px] font-semibold leading-tight text-[#f9e7c4] md:text-[44px]`}
          >
            {isSearched ? "We couldn't find that order" : "Track your order"}
          </h1>
          <p
            role={isSearched ? "status" : undefined}
            className="m-0 mb-7 mt-3 max-w-[46ch] text-[17px] leading-7 text-[#f7e3e8] md:text-lg"
          >
            {isSearched
              ? "Check the order number and the phone number you ordered with, then try again."
              : "অর্ডার নাম্বার অথবা মোবাইল নাম্বার দিয়ে আপনার অর্ডারটি খুঁজুন।"}
          </p>
          <SearchForm orderId={orderId} phone={phone} />
        </PhotoCard>
      </div>
    );
  }

  const { title, bangla } = trackingHeadline(orderDetails.orderStatus);
  const toPay = orderDetails.dueAmount ?? orderDetails.totalAmount ?? 0;
  const photos = Array.from(
    new Set(
      orderDetails.products
        ?.map((product) => product.mainImageUrl || product.image)
        .filter(Boolean),
    ),
  ).slice(0, 3);

  return (
    <div data-fits-content className="pb-4 pt-4 lg:pt-5">
      <div className="mb-5 grid grid-cols-1 items-center gap-4 lg:mb-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,620px)] lg:gap-8">
        <div className="flex items-center gap-6">
          <h1
            className={`${displayFont.className} m-0 text-[34px] font-semibold leading-tight text-[#5f0e27] md:text-[42px]`}
          >
            Track order
          </h1>
          <span aria-hidden className={`${cart.thread} lg:hidden xl:block`} />
        </div>
        {hideSearchBar ? null : <SearchForm orderId={orderId} phone={phone} />}
      </div>

      <PhotoCard photos={photos} photoClass={styles.wideOnly}>
        <h2
          className={`${displayFont.className} m-0 text-[30px] font-semibold leading-tight text-[#f9e7c4] md:text-[38px]`}
        >
          {title}
        </h2>
        {bangla ? (
          <p className="m-0 mt-2 text-[17px] leading-7 text-[#f7e3e8]">
            {bangla}
          </p>
        ) : null}
        <TrackingProgressStepper orderStatus={orderDetails.orderStatus} />
        <dl className={card.facts}>
          <div>
            <dt>Order number</dt>
            <dd>{orderDetails.orderId}</dd>
          </div>
          <div>
            <dt>Placed on</dt>
            <dd>{orderDate(orderDetails.createdAt)}</dd>
          </div>
          <div>
            <dt>{toPay > 0 ? "To pay" : "Payment"}</dt>
            <dd>{toPay > 0 ? taka(toPay) : "Paid in full"}</dd>
          </div>
        </dl>
      </PhotoCard>

      <div className="mt-5">
        <SuccessOrderDetailsViewer
          orderDetails={orderDetails}
          updates={<OrderUpdates orderDetails={orderDetails} />}
        />
      </div>
    </div>
  );
};

export default TrackOrdersOverview;
