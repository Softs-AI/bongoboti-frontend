import React from "react";
import ProductsListViewer from "./ProductsListViewer";
import { SingleProductOfList } from "@/Types/productTypes";

const AreYouLookingForProductsViewer = ({
  productList,
}: {
  productList: SingleProductOfList[];
}) => {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-start px-4 py-12">
      {/* Not Found Hero */}
      <div className="mb-10 flex flex-col items-center gap-3">
        {/* Icon */}
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-pink-50 shadow-inner">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-12 w-12 text-pink-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 10.5a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19.5 19.5l-4.35-4.35"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9.75 10.5h.008v.008H9.75V10.5zm2.25 0h.008v.008H12V10.5z"
            />
          </svg>
        </div>

        {/* Heading — avoid "Product Not Found" (Google soft 404 signal) */}
        <h1 className="text-2xl font-bold tracking-tight text-gray-800 md:text-3xl">
          No matching products
        </h1>
        <p className="max-w-md text-center text-sm text-gray-500 md:text-base">
          We couldn&apos;t find products for this search. Try a different keyword
          or browse our recommendations below.
        </p>

        {/* Divider with label */}
        <div className="mt-6 flex w-full max-w-sm items-center gap-3">
          <span className="h-px flex-1 bg-pink-200" />
          <span className="whitespace-nowrap text-xs font-semibold uppercase tracking-widest text-pink-400">
            Are you looking for these?
          </span>
          <span className="h-px flex-1 bg-pink-200" />
        </div>
      </div>

      {/* Related Products */}
      <div>
        <ProductsListViewer
          accessToken=""
          productList={productList}
          loading={false}
          xxl={5}
          xl={5}
          lg={4}
          md={3}
          sm={2}
        />
      </div>
    </div>
  );
};

export default AreYouLookingForProductsViewer;
