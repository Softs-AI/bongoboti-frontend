import RegistrationComponent from "@/Components/Authentication/RegistrationPage/RegistrationComponent";
import ShopLayout from "@/Layouts/ShopLayout";
import { ROUTES } from "@/Routes";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sanitizeRedirect } from "@/utils/authRedirect";

export const metadata: Metadata = {
  title: "Registration | Bongoboti",
  description:
    "Create your Bongoboti account for faster checkout and order tracking.",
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

const RegistrationPage = async ({ searchParams }: AuthPageProps) => {
  const params = await searchParams;
  const accessToken = (await cookies()).get("GMK")?.value;
  if (accessToken) {
    // Already logged in: go where they were heading instead of home.
    redirect(sanitizeRedirect(firstParam(params.redirect ?? params.redirectUrl)) || ROUTES.HOME);
  }
  return (
    <ShopLayout>
      <RegistrationComponent />
    </ShopLayout>
  );
};

export default RegistrationPage;
