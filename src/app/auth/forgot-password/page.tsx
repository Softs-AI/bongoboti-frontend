import ForgotPasswordPageOverview from "@/Components/Authentication/ForgotPasswordComponents/ForgotPasswordPageOverview";
import ShopLayout from "@/Layouts/ShopLayout";
import { ROUTES } from "@/Routes";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Forgot Password | Bongoboti",
  description: "Recover your Bongoboti account with OTP and reset password.",
  robots: {
    index: false,
    follow: false,
    googleBot: "noindex, nofollow, noarchive",
  },
};

const ForgotPasswordPage = async () => {
  const accessToken = (await cookies()).get("GMK")?.value;
  if (accessToken) {
    redirect(ROUTES.HOME);
  }
  return (
    <ShopLayout>
      <ForgotPasswordPageOverview />
    </ShopLayout>
  );
};

export default ForgotPasswordPage;
