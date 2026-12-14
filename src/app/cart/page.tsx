import CartPageOverview from "@/Components/CartComponents/CartPageOverview";
import NoUserCartOverview from "@/Components/NoUserComponents/NoUserCartComponents/NoUserCartOverview";
import ShopLayout from "@/Layouts/ShopLayout";
import { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
  title: "Cart | Bongoboti",
  description: "Review products in your cart before checkout.",
  robots: {
    index: false,
    follow: false,
    googleBot: "noindex, nofollow, noarchive",
  },
};

const CartPage = async () => {
  const accessToken = (await cookies()).get("GMK")?.value;

  return (
    <ShopLayout>
      {accessToken ? (
        <CartPageOverview accessToken={accessToken ? accessToken : ""} />
      ) : (
        <NoUserCartOverview />
      )}
    </ShopLayout>
  );
};

export default CartPage;
