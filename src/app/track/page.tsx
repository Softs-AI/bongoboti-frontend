import TrackOrdersOverview from "@/Components/TrackOrderComponents/TrackOrdersOverview";
import ShopLayout from "@/Layouts/ShopLayout";
import { OrdersDetailsResponse } from "@/Types/orderTypes";
import { BASE_URL } from "@/environment/environment";
import { Metadata } from "next";
import { notFound } from "next/navigation";

interface SearchParams {
  orderId: string;
  phone: string;
}

export const metadata: Metadata = {
  title: "Track Order | Bongoboti",
  description:
    "Track your Bongoboti order status using your order ID and phone number.",
  robots: {
    index: false,
    follow: false,
    googleBot: "noindex, nofollow, noarchive",
  },
};

const TrackOrderPage = async ({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) => {
  const { orderId, phone } = await searchParams;
  const data: OrdersDetailsResponse | null =
    orderId?.length || phone?.length
      ? await getOrderDetails({ orderId, phone })
      : null;

  return (
    <ShopLayout>
      <TrackOrdersOverview
        orderDetails={data?.result}
        orderId={orderId ?? ""}
        phone={phone ?? ""}
        hideSearchBar={false}
      />
    </ShopLayout>
  );
};

export default TrackOrderPage;

async function getOrderDetails({ orderId, phone }: SearchParams) {
  const queryParams = new URLSearchParams();

  if (orderId) queryParams.append("orderId", orderId);
  if (phone) queryParams.append("phone", phone);

  const filter = queryParams.toString();
  const res = await fetch(`${BASE_URL}/orders/track?${filter}`, {
    // cache: "no-cache",
    next: { revalidate: 0 },
  });

  return res.json();
}
