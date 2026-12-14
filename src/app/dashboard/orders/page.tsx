import OrdersPageOverview from "@/Components/OrdersPageComponents/OrdersPageOverview";
import UserDashboardLayout from "@/Layouts/UserDashboardLayout";
import { ROUTES } from "@/Routes";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Orders | Bongoboti",
  description: "View your Bongoboti order history and current order status.",
  robots: {
    index: false,
    follow: false,
    googleBot: "noindex, nofollow, noarchive",
  },
};
const OrdersPage = async () => {
  const accessToken = (await cookies()).get("GMK")?.value;

  if (!accessToken) {
    redirect(ROUTES.LOG_IN(ROUTES.DASHBOARD.ORDERS.HOME));
    return null;
  }
  return (
    <UserDashboardLayout>
      <OrdersPageOverview accessToken={accessToken ? accessToken : ""} />
    </UserDashboardLayout>
  );
};

export default OrdersPage;
