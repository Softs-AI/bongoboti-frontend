import NoUserCartOverview from "@/Components/NoUserComponents/NoUserCartComponents/NoUserCartOverview";
import ShopLayout from "@/Layouts/ShopLayout";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Guest Cart | Bongoboti",
  description: "Review items in your guest cart before checkout on Bongoboti.",
  robots: {
    index: false,
    follow: false,
    googleBot: "noindex, nofollow, noarchive",
  },
};

const NoUserCartPage = () => {
  return (
    <ShopLayout>
      <div>
        <NoUserCartOverview />
      </div>
    </ShopLayout>
  );
};

export default NoUserCartPage;
