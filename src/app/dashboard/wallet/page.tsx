import WalletPageOverview from "@/Components/WalletComponents/WalletPageOverview";
import UserDashboardLayout from "@/Layouts/UserDashboardLayout";
import { ROUTES } from "@/Routes";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Wallet & Referrals | Bongoboti",
  description: "Your Bongoboti wallet points, referral code and points history.",
  robots: {
    index: false,
    follow: false,
    googleBot: "noindex, nofollow, noarchive",
  },
};

const WalletPage = async () => {
  const accessToken = (await cookies()).get("GMK")?.value;

  if (!accessToken) {
    redirect(ROUTES.LOG_IN(ROUTES.DASHBOARD.WALLET));
    return null;
  }
  return (
    <UserDashboardLayout>
      <WalletPageOverview accessToken={accessToken} />
    </UserDashboardLayout>
  );
};

export default WalletPage;
