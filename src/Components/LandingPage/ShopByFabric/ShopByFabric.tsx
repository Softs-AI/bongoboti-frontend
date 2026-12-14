"use client";

import TitleViewer from "@/Components/ReusableComponents/TitleViewer/TitleViewer";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import Link from "next/link";
import { useContext } from "react";

/**
 * "Shop by Fabric" on the homepage: one pill per fabric (silk, cotton, katan,
 * muslin, georgette), linking to the products filtered by it.
 *
 * Fabrics are the admin-managed list, loaded by the
 * layout alongside the occasions, so this adds no request of its own.
 */
const ShopByFabric = () => {
  const { fabrics: allFabrics }: ContextDataType =
    useContext(LocalDataContext);
  const fabrics = (allFabrics ?? []).filter((fabric) => fabric?.name?.trim());

  if (!fabrics.length) return null;

  return (
    <section>
      <TitleViewer titleOne="Shop by" titleTwo="Fabric" seeAllButton={false} />
      <ul className="m-0 flex list-none flex-wrap justify-center gap-2 p-0 md:gap-3">
        {fabrics.map((fabric) => (
          <li key={fabric._id} className="m-0">
            <Link
              href={ROUTES.PRODUCTS.FABRIC(encodeURIComponent(fabric.name))}
              className="inline-block rounded-full border border-[#e7cad1] bg-white px-5 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:border-[#8a1538] hover:bg-[#fbeff2] hover:text-[#6b1030] md:px-7 md:py-2.5 md:text-base"
            >
              {fabric.name.replace(/\s+/g, " ").trim()}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default ShopByFabric;
