import UserDashboardLayout from "@/Layouts/UserDashboardLayout";
import { ROUTES } from "@/Routes";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AccountPageOverview from "@/Components/AccountComponents/AccountPageOverview";

export const metadata: Metadata = {
  title: "User Account | Bongoboti",
  description: "View and manage your account information on Bongoboti.",
  robots: {
    index: false,
    follow: false,
    googleBot: "noindex, nofollow, noarchive",
  },
};

const AccountPage = async () => {
  const accessToken = (await cookies()).get("GMK")?.value;
  if (!accessToken) {
    redirect(ROUTES.LOG_IN(ROUTES.DASHBOARD.ACCOUNT));
  }
  return (
    <UserDashboardLayout>
      <AccountPageOverview accessToken={accessToken ?? ""} />
    </UserDashboardLayout>
  );
};

export default AccountPage;
