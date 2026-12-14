import Link from "next/link";
import { PackageOpen, ShoppingBag } from "lucide-react";
import { ROUTES } from "@/Routes";

/** Empty listing UI — never use "Product Not Found" here (causes Google soft 404). */
export const EmptyProductCollection = ({
  title = "No products in this collection",
  description = "We're restocking authentic sarees. Browse other collections while you wait.",
}: {
  title?: string;
  description?: string;
}) => (
  <div className="flex min-h-[40vh] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-[#fcf5f7]/50 px-6 py-14 text-center">
    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#8a1538]/10 text-[#8a1538]">
      <PackageOpen className="h-7 w-7" />
    </div>
    <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
    <p className="mt-2 max-w-md text-sm text-gray-500">{description}</p>
    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
      <Link
        href={ROUTES.PRODUCTS.HOME}
        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8a1538] to-[#861733] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:shadow-md"
      >
        <ShoppingBag className="h-4 w-4" />
        Browse all products
      </Link>
      <Link
        href={ROUTES.CATEGORIES}
        className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:border-[#8a1538]/30 hover:text-[#8a1538]"
      >
        View categories
      </Link>
    </div>
  </div>
);
