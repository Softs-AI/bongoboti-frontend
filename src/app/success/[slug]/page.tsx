import OrderSuccessOverview from "@/Components/ReusableComponents/OrderSuccessComponent/OrderSuccessOverview";
import PageVoiceOver from "@/Components/ReusableComponents/PageVoiceOver/PageVoiceOver";
import ShopLayout from "@/Layouts/ShopLayout";
import { OrdersDetailsResponse } from "@/Types/orderTypes";
import { BASE_URL } from "@/environment/environment";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{ slug: string }>;
}

export const metadata: Metadata = {
  title: "Order Success | Bongoboti",
  description:
    "Order confirmation and success details for your recent purchase.",
  robots: {
    index: false,
    follow: false,
    googleBot: "noindex, nofollow, noarchive",
  },
};

const SuccessPage = async ({ params }: Props) => {
  const { slug } = await params;

  const accessToken = (await cookies()).get("GMK")?.value;
  const data: OrdersDetailsResponse = await getData(slug);
  // An unknown order number comes back as 200 with an empty result.
  if (!data?.result) notFound();
  return (
    <ShopLayout>
      {/* Keyed by order, so each new order is celebrated once. */}
      <PageVoiceOver
        src="/audio/order-success.mp3"
        onceKey={`order-success:${slug}`}
        label="order confirmation message"
      />
      <OrderSuccessOverview
        orderDetails={data.result}
        accessToken={accessToken}
      />
    </ShopLayout>
  );
};

export default SuccessPage;

async function getData(orderId: string) {
  const res = await fetch(`${BASE_URL}/orders/single/${orderId}`, {
    // cache: "no-cache",
    next: { revalidate: 0 },
  });

  if (!res.ok) {
    notFound();
    throw new Error("Failed to fetch data");
  }

  return res.json();
}