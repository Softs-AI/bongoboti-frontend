import CompleteProfileOverview from "@/Components/Authentication/CompleteProfile/CompleteProfileOverview";
import ShopLayout from "@/Layouts/ShopLayout";
import { ROUTES } from "@/Routes";
import { sanitizeRedirect } from "@/utils/authRedirect";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Complete your profile | Bongoboti",
  description: "Add your phone number and delivery address to finish signing up.",
  robots: {
    index: false,
    follow: false,
    googleBot: "noindex, nofollow, noarchive",
  },
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const CompleteProfilePage = async ({ searchParams }: Props) => {
  const params = await searchParams;
  const raw = params.redirect ?? params.redirectUrl;
  const target = sanitizeRedirect(Array.isArray(raw) ? raw[0] : raw);

  const accessToken = (await cookies()).get("GMK")?.value;
  if (!accessToken) {
    redirect(ROUTES.LOG_IN(target));
  }
  return (
    <ShopLayout>
      <CompleteProfileOverview />
    </ShopLayout>
  );
};

export default CompleteProfilePage;
