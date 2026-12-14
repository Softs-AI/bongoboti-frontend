import TrackOrdersOverview from "@/Components/TrackOrderComponents/TrackOrdersOverview";
import ShopLayout from "@/Layouts/ShopLayout";
import { OrdersDetailsResponse } from "@/Types/orderTypes";
import { BASE_URL } from "@/environment/environment";
import { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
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

const SingleOrderTrackPage = async ({ params }: Props) => {
  const { slug } = await params;
  const data: OrdersDetailsResponse = await getOrderDetails(slug);

  return (
    <ShopLayout>
      <TrackOrdersOverview
        orderDetails={data?.result}
        orderId={data?.result?.orderId ?? ""}
        phone={data?.result?.phoneNumber ?? ""}
        hideSearchBar={true}
      />
    </ShopLayout>
  );
};

export default SingleOrderTrackPage;

async function getOrderDetails(slug: string) {
  const res = await fetch(`${BASE_URL}/orders/single/${slug}`, {
    next: { revalidate: 300 },
  });

  return res.json();
}
