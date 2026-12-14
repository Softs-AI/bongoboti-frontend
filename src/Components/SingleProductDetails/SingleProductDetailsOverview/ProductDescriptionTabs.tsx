"use client";
import React, { useState } from "react";
import DescriptionTab from "../SingleProductDetailsWidgets/DescriptionTab";
import AdditionalInfoTab from "../SingleProductDetailsWidgets/AdditionalInfoTab";
import ReviewTab from "../SingleProductDetailsWidgets/ReviewTab";
import DeliveryTab from "../SingleProductDetailsWidgets/DeliveryTab";
import {
  SingleProductOfList,
  SingleProductResponse,
} from "@/Types/productTypes";

interface Props {
  productDetails: SingleProductResponse;
  relatedProducts?: SingleProductOfList[];
  sameBrandProducts?: SingleProductOfList[];
}

const ProductDescriptionTabs = ({
  productDetails,
  relatedProducts,
  sameBrandProducts,
}: Props) => {
  const [selectedTab, setSelectedTab] = useState<string>("DESCRIPTION");
  return (
    <div className="mt-8 w-full overflow-x-hidden rounded-2xl border border-[#e8d7db] bg-white p-4 text-black shadow-lg md:p-5">
      <div className="mb-5 overflow-x-auto">
        <div className="inline-flex min-w-full flex-nowrap items-center justify-between rounded-2xl bg-[#f9f2f4] p-2 md:min-w-max">
          {["DESCRIPTION", "INGREDIENTS", "HOW TO USE", "REVIEWS"].map(
            (singleTab: string) => (
              <button
                key={singleTab}
                type="button"
                className={`whitespace-nowrap rounded-full border px-1 py-2 text-[11px] font-semibold uppercase tracking-wide transition-all duration-200 md:px-4 md:text-sm ${
                  selectedTab === singleTab
                    ? "border-[#8a1538] bg-[#fcf3f5] text-[#8a1538] shadow-sm"
                    : "border-transparent bg-transparent text-gray-700 hover:bg-white hover:text-[#8a1538]"
                }`}
                onClick={() => setSelectedTab(singleTab)}
              >
                {singleTab}
              </button>
            ),
          )}
        </div>
      </div>

      <div>
        {selectedTab === "DESCRIPTION" ? (
          <DescriptionTab
            description={productDetails?.result?.productDescription}
            faqs={productDetails?.result?.faqs}
            product={{
              name: productDetails?.result?.name,
              discountPrice: productDetails?.result?.discountPrice,
              brand: productDetails?.result?.brand,
              brandSlug: productDetails?.result?.brandSlug,
              productCategory: productDetails?.result?.productCategory,
              categorySlug: productDetails?.result?.categorySlug,
            }}
            relatedProducts={relatedProducts}
            sameBrandProducts={sameBrandProducts}
          />
        ) : selectedTab === "INGREDIENTS" ? (
          <AdditionalInfoTab productDetails={productDetails?.result} />
        ) : selectedTab === "HOW TO USE" ? (
          <div
            dangerouslySetInnerHTML={{
              __html: productDetails?.result?.howToUse
                ? productDetails?.result?.howToUse
                : "<p>No Description</p>",
            }}
          />
        ) : selectedTab === "REVIEWS" ? (
          <ReviewTab productId={productDetails.result._id} />
        ) : (
          <DeliveryTab />
        )}
      </div>
    </div>
  );
};

export default ProductDescriptionTabs;
