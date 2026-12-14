import SupershopOverview from "@/Components/Supershop/SupershopOverview";
import ShopLayout from "@/Layouts/ShopLayout";
import { Metadata } from "next";

const TITLE = "Saree Supershop — Shop Every Collection | Bongoboti";
const DESCRIPTION =
  "Browse every Bongoboti product on store-style racks, aisle by aisle — by brand or by category. Fill your trolley and place one order for everything.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://bongoboti.com/supershop" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://bongoboti.com/supershop",
    type: "website",
  },
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const SupershopPage = async ({ searchParams }: Props) => {
  const { by } = await searchParams;
  return (
    <ShopLayout>
      <SupershopOverview initialKind={by === "category" ? "category" : "brand"} />
    </ShopLayout>
  );
};

export default SupershopPage;
