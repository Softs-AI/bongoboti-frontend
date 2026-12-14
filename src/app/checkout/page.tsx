import CheckoutPageOverview from "@/Components/CheckoutPageComponents/CheckoutPageOverview";
import NoUserCheckoutOverview from "@/Components/NoUserComponents/NoUserCheckoutComponents/NoUserCheckoutOverview";
import PageVoiceOver from "@/Components/ReusableComponents/PageVoiceOver/PageVoiceOver";
import ShopLayout from "@/Layouts/ShopLayout";
import { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
  title: "Checkout | Bongoboti",
  description: "Complete your Bongoboti order securely at checkout.",
  robots: {
    index: false,
    follow: false,
    googleBot: "noindex, nofollow, noarchive",
  },
};

const CheckoutPage = async () => {
  const accessToken = (await cookies()).get("GMK")?.value;

  return (
    <ShopLayout>
      {/* Plays every time checkout opens, not once per session. */}
      <PageVoiceOver
        src="/audio/bongoboti-checkout-assistant.mp3"
        label="checkout assistant"
      />
      {accessToken ? (
        <CheckoutPageOverview accessToken={accessToken ? accessToken : ""} />
      ) : (
        <NoUserCheckoutOverview />
      )}
    </ShopLayout>
  );
};

export default CheckoutPage;
