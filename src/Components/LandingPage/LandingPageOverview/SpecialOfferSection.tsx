"use client";

import ProductsListViewer from "@/Components/ReusableComponents/ProductsListViewer/ProductsListViewer";
import SeeAllOfferButton from "@/Components/ReusableComponents/SpecialOfferBannerAndTimer/SeeAllOfferButton";
import SpecialOfferBannerAndTimer from "@/Components/ReusableComponents/SpecialOfferBannerAndTimer/SpecialOfferBannerAndTimer";
import { showsSeeAllAt } from "@/Components/utils/offerStyles";
import { SpecialOfferData } from "./homePageContentTypes";
import ProductsListViewerTwo from "@/Components/ReusableComponents/ProductsListViewer/ProductListViewerTwo";

interface Props {
  specialOffer?: SpecialOfferData;
  accessToken: string;
}

const SpecialOfferSection = ({ specialOffer, accessToken }: Props) => {
  if (!specialOffer) return null;

  return (
    <div>
      {/* 🔥 Modern Banner */}
      <SpecialOfferBannerAndTimer specialOffer={specialOffer} />

      {/* 🛍 Products */}
      <ProductsListViewerTwo
        productList={specialOffer?.products?.slice(0, 10)}
        loading={!specialOffer?.products?.length}
        accessToken={accessToken}
        xxl={5}
        xl={5}
        lg={4}
        md={3}
        sm={2}
      />

      {/* The "right" placement lives up in the banner/countdown row; only the
          "bottom" one can be drawn here, after the products. */}
      {showsSeeAllAt(specialOffer, "bottom") ? (
        <div className="mt-4 flex justify-center">
          <SeeAllOfferButton slug={specialOffer.slug} />
        </div>
      ) : null}
    </div>
  );
};

export default SpecialOfferSection;
