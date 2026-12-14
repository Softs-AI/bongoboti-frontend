import { SingleProductDetailsType } from "@/Types/productTypes";
import React from "react";

interface Props {
  accessToken: string;
  productDetails: SingleProductDetailsType;
}

const BuyNowPage = ({ accessToken, productDetails }: Props) => {
  return (
    <div>
      <h2>Buy now page</h2>
    </div>
  );
};

export default BuyNowPage;
