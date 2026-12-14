import LoginPageOverview from "@/Components/Authentication/LoginPageComponents/LoginPageOverview";
import ShopLayout from "@/Layouts/ShopLayout";
import { ROUTES } from "@/Routes";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sanitizeRedirect } from "@/utils/authRedirect";

export const metadata: Metadata = {
  title: "Login | Bongoboti",
  description:
    "Sign in to your Bongoboti account to manage orders and wishlist.",
  robots: {
    index: false,
    follow: false,
    googleBot: "noindex, nofollow, noarchive",
  },
};
type AuthPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const firstParam = (value?: string | string[]) =>
  Array.isArray(value) ? value[0] : value;

const LoginPage = async ({ searchParams }: AuthPageProps) => {
  const params = await searchParams;
  const accessToken = (await cookies()).get("GMK")?.value;
  if (accessToken) {
    // Already logged in: go where they were heading instead of home.
    redirect(sanitizeRedirect(firstParam(params.redirect ?? params.redirectUrl)) || ROUTES.HOME);
  }
  return (
    <ShopLayout>
      <LoginPageOverview />
    </ShopLayout>
  );
};

export default LoginPage;
