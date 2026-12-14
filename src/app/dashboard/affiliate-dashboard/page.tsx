import UserDashboardLayout from "@/Layouts/UserDashboardLayout";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Affiliate Dashboard | Bongoboti",
  description: "Affiliate dashboard and performance overview for Bongoboti.",
  robots: {
    index: false,
    follow: false,
    googleBot: "noindex, nofollow, noarchive",
  },
};

const AffiliateDashboardPage = () => {
  return (
    <UserDashboardLayout>
      <h2>Affiliate Dashboard page</h2>
    </UserDashboardLayout>
  );
};

export default AffiliateDashboardPage;
