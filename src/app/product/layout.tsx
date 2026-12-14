import ShopLayout from "@/Layouts/ShopLayout";

/* Shared shop chrome for every product page. Being a layout, it is kept
   mounted when moving from one product to another — the header, countdown
   and nav do not re-render or jump; only the page (or its loading skeleton)
   is swapped inside it. */
export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return <ShopLayout>{children}</ShopLayout>;
}
