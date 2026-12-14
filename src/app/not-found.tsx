import NotFoundPage from "@/Components/ReusableComponents/NotFoundPageComponent/NotFoundPage";
import ShopLayout from "@/Layouts/ShopLayout";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found | Bongoboti",
  description: "The page you are looking for does not exist.",
  robots: {
    index: false,
    follow: false,
  },
};

const NotFound = () => {
  return (
    <ShopLayout>
      <NotFoundPage />
    </ShopLayout>
  );
};

export default NotFound;
