import { SingleProductOfList } from "@/Types/productTypes";
import React from "react";
import SpinnerLoader from "../SpinnerLoader/SpinnerLoader";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/Routes";

const highlightText = (text: string, query: string) => {
  if (!query.trim()) return text;

  // Split query into individual words/parts
  const queryParts = query.trim().split(/\s+/);

  // Create a regex pattern that matches any of the query parts (escape special chars)
  const pattern = queryParts
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  const regex = new RegExp(`(${pattern})`, "gi");

  const parts = text.split(regex);
  return parts.map((part, idx) =>
    queryParts.some((q) => part.toLowerCase() === q.toLowerCase()) ? (
      <span key={idx} className="bg-yellow-300 font-bold">
        {part}
      </span>
    ) : (
      part
    ),
  );
};

interface SearchListParams {
  isSearchItemsLoading: boolean;
  products: SingleProductOfList[];
  handleClose: () => void;
  searchQuery?: string;
  areYouLookingFor?: SingleProductOfList[];
}

const SearchProductsList = ({
  isSearchItemsLoading,
  products,
  handleClose,
  searchQuery,
  areYouLookingFor,
}: SearchListParams) => {
  const productsToShow = products?.length ? products : areYouLookingFor;
  return (
    <div className="top-div absolute left-[-170px] top-[45px] z-20 w-[88vw] rounded-lg border border-black bg-white p-2 shadow sm:left-[-295px] sm:w-[65vw] md:left-[-100px] md:top-full md:w-[600px]">
      <div className="max-h-[500px] overflow-y-auto">
        {areYouLookingFor?.length ? (
          <div className="mb-4 px-2">
            <p className="text-sm font-semibold text-gray-500">
              Are you looking for?
            </p>
          </div>
        ) : null}
        {!isSearchItemsLoading ? (
          <>
            {productsToShow?.length ? (
              <div>
                {productsToShow?.map((singleProduct: SingleProductOfList) => (
                  <Link
                    href={ROUTES.PRODUCTS.VIEW(singleProduct?.slug)}
                    key={singleProduct.id}
                  >
                    <div className="mb-1 flex gap-2 rounded border-b-2 py-2 transition hover:bg-gray-100">
                      <div className="flex-shrink-0">
                        <Image
                          src={generateProductImage(singleProduct.mainImageUrl)}
                          alt={singleProduct.name}
                          height={100}
                          width={100}
                          style={{ height: "100px", width: "100px" }}
                          className="rounded"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="mb-2 text-sm font-semibold text-black">
                          {highlightText(singleProduct.name, searchQuery || "")}
                        </p>
                        <div className="flex flex-col gap-1 py-1 text-xs font-semibold">
                          <p className="text-sm font-semibold">
                            Brand :{" "}
                            <span className="font-normal">
                              {highlightText(
                                singleProduct.brand,
                                searchQuery || "",
                              )}
                            </span>
                          </p>
                          <p className="text-sm font-semibold">
                            Status :{" "}
                            <span
                              className={`font-normal ${
                                singleProduct.isPreOrder
                                  ? "text-fuchsia-600"
                                  : singleProduct.isAvailable
                                    ? "text-green-600"
                                    : "text-red-600"
                              }`}
                            >
                              {singleProduct.isPreOrder
                                ? "Pre-Order"
                                : singleProduct.isAvailable
                                  ? "In Stock"
                                  : "Out of Stock"}
                            </span>
                          </p>
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <h2 className="text-sm font-bold text-orange-600">
                            ৳ {singleProduct.discountPrice}
                          </h2>
                          {singleProduct.price !==
                          singleProduct.discountPrice ? (
                            <span className="text-xs text-slate-500 line-through">
                              ৳{singleProduct.price}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="font-medium text-gray-500">No results found</p>
              </div>
            )}
          </>
        ) : (
          <div className="py-8">
            <SpinnerLoader />
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-3 p-2">
        <button
          className="cursor-pointer text-sm font-medium text-primary hover:underline"
          onClick={handleClose}
          aria-label="close"
        >
          Close
        </button>
        <Link
          href={ROUTES.SEARCH(searchQuery?.trim())}
          className="rounded-lg bg-primary px-4 py-2 font-bold text-white hover:bg-orange-400"
          onClick={handleClose}
          aria-label="view-all"
        >
          View all
        </Link>
      </div>
    </div>
  );
};

export default SearchProductsList;
