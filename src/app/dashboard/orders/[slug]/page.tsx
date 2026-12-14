import OrderDetailsOverview from "@/Components/OrderDetails/OrderDetailsOverview";
import UserDashboardLayout from "@/Layouts/UserDashboardLayout";
import { ROUTES } from "@/Routes";
import { OrdersDetailsResponse } from "@/Types/orderTypes";
import { BASE_URL } from "@/environment/environment";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

interface Props {
  params: Promise<{ slug: string }>;
}

export const metadata: Metadata = {
  title: "Order Details | Bongoboti",
  description: "View details of a specific Bongoboti order.",
  robots: {
    index: false,
    follow: false,
    googleBot: "noindex, nofollow, noarchive",
  },
};

const OrderDetailsPage = async ({ params }: Props) => {
  const { slug } = await params;
  const accessToken = (await cookies()).get("GMK")?.value;
  if (!accessToken) {
    redirect(ROUTES.LOG_IN(ROUTES.DASHBOARD.ORDERS.VIEW(slug)));
    return null;
  }
  const data: OrdersDetailsResponse = await getData(slug);
  
  return (
    <UserDashboardLayout>
      <OrderDetailsOverview orderDetails={data.result} />
    </UserDashboardLayout>
  );
};

export default OrderDetailsPage;

async function getData(orderId: string) {
  const res = await fetch(`${BASE_URL}/orders/single/${orderId}`, {
    next: { revalidate: 300 },
  });

  if (!res.ok) {
    notFound();
    throw new Error("Failed to fetch data");
  }

  return res.json();
}
