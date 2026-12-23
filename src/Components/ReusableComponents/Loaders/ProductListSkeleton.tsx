// components/ProductSkeleton.tsx
import React from "react";
import Skeleton from "react-loading-skeleton";

const ProductsListSkeleton = () => {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 ">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num: number) => (
        <div
          className="animate-pulse overflow-hidden rounded-xl bg-white shadow-sm"
          key={num}
        >
          <div className="aspect-[4/5]">
            <Skeleton height="100%" containerClassName="block h-full leading-none" borderRadius={0} />
          </div>

          <div className="px-3 pb-3 pt-3">
            <Skeleton height={44} style={{ marginBottom: "5px" }} />
            <Skeleton height={36} width={110} style={{ marginBottom: "5px" }} />
            <Skeleton height={40} />
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductsListSkeleton;
