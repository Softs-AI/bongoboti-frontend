// components/ProductSkeleton.tsx
import React from "react";
import Skeleton from "react-loading-skeleton";

/** From which width each card of a single row fits: 2, 3, 4, then 5 columns. */
const ROW_CLASSES = ["", "", "max-md:hidden", "max-lg:hidden", "max-xl:hidden"];

const ProductsListSkeleton = ({ oneRow = false }: { oneRow?: boolean }) => {
  return (
    <div className="grid grid-cols-2 gap-x-1.5 gap-y-3 md:gap-x-2 md:gap-y-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 ">
      {Array.from({ length: oneRow ? 5 : 10 }, (_, num) => (
        <div
          className={`animate-pulse overflow-hidden rounded-2xl bg-[#fbf4f5] ${oneRow ? ROW_CLASSES[num] : ""}`}
          key={num}
        >
          <div className="aspect-saree">
            <Skeleton height="100%" containerClassName="block h-full leading-none" borderRadius={0} />
          </div>

          <div className="px-2.5 pb-3 pt-2 md:px-3.5 md:pb-3.5">
            <Skeleton height={16} width="50%" style={{ marginBottom: "10px" }} />
            <Skeleton height={44} style={{ marginBottom: "8px" }} />
                        <Skeleton height={48} width={110} />
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductsListSkeleton;
