"use client";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ROUTES } from "@/Routes";
import { SingleCategory } from "@/services/bannerBrandCategoryServices";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";

const CategoriesList = ({ categories }: { categories: SingleCategory[] }) => {
  const [searchTerm, setSearchTerm] = useState("");

  const visibleCategories = useMemo(() => {
    const preparedBrands =
      categories?.filter(
        (singleBrand) =>
          singleBrand?.slug &&
          singleBrand?.slug !== "All" &&
          singleBrand?.name?.trim(),
      ) ?? [];

    if (!searchTerm.trim()) {
      return preparedBrands;
    }

    const normalizedSearch = searchTerm.toLowerCase();
    return preparedBrands.filter((singleBrand) =>
      singleBrand.name.toLowerCase().includes(normalizedSearch),
    );
  }, [categories, searchTerm]);

  const highlightedName = useCallback(
    (name: string) => {
      const trimmedTerm = searchTerm.trim();
      if (!trimmedTerm) return name;

      const lowerName = name.toLowerCase();
      const lowerTerm = trimmedTerm.toLowerCase();
      const index = lowerName.indexOf(lowerTerm);

      if (index === -1) return name;

      return (
        <>
          {name.slice(0, index)}
          <mark className="rounded bg-rose-100 px-0.5 text-rose-700">
            {name.slice(index, index + trimmedTerm.length)}
          </mark>
          {name.slice(index + trimmedTerm.length)}
        </>
      );
    },
    [searchTerm],
  );

  return (
    <div className="pb-10 pt-2">
      {/* Page Header */}
      <div className="mb-2 flex flex-wrap items-center justify-between bg-slate-50/95 px-4 backdrop-blur md:flex-nowrap">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Shop by Categories
          </h1>
          <p className="mt-2 text-gray-500">Explore products by category</p>
        </div>
        <div className="space-y-4 bg-slate-50/95 py-4 backdrop-blur">
          <label htmlFor="category-search">Search Categories</label>
          <input
            id="category-search"
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search categories..."
            className="h-10 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-800 outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />
        </div>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {visibleCategories.map((category: SingleCategory) => (
          <Link
            href={ROUTES.PRODUCTS.CATEGORY(category.slug)}
            key={category._id}
            className="group cursor-pointer overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:shadow-xl"
          >
            {/* Image */}
            <div className="flex aspect-square items-center justify-center overflow-hidden bg-gray-50">
              <Image
                height={100}
                width={100}
                src={generateProductImage(category.imageUrl)}
                alt={category.name}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
              />
            </div>

            {/* Content */}
            <div className="p-4 text-center">
              <p className="mt-3 line-clamp-2 text-xs font-medium text-slate-700 sm:text-sm">
                {highlightedName(category.name)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default CategoriesList;
