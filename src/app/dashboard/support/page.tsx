import UserDashboardLayout from "@/Layouts/UserDashboardLayout";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Support | Bongoboti",
  description: "Get support for your Bongoboti account and orders.",
  robots: {
    index: false,
    follow: false,
    googleBot: "noindex, nofollow, noarchive",
  },
};

const SupportPage = () => {
  return (
    <UserDashboardLayout>
      <div>
        <h2>This is Support page</h2>
      </div>
    </UserDashboardLayout>
  );
};

export default SupportPage;
