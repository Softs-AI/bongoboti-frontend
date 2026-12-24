"use client";
import {
  SingleProductDetailsType,
  SingleProductOfList,
} from "@/Types/productTypes";
import { useCallback, useMemo, useState } from "react";

/**
 * Owns the selected-variant state for a product page. Lives in the page-level
 * parent so the image viewer and the cart panel stay on the same selection.
 */
export const useProductVariants = (
  productDetails?: SingleProductDetailsType,
) => {
  const variants = productDetails?.variants;

  // The base product is itself a selectable option, so it heads the list unless
  // the API already returned it among the variants.
  const variantOptions: SingleProductOfList[] = useMemo(() => {
    if (!variants?.length || !productDetails) return [];
    const baseAsVariant: SingleProductOfList = {
      _id: productDetails._id,
      id: productDetails.id,
      slug: productDetails.slug,
      name: productDetails.name,
      price: productDetails.price,
      discountPrice: productDetails.discountPrice,
      deal: productDetails.deal,
      mainImageUrl: productDetails.mainImageUrl,
      rating: productDetails.rating,
      brand: productDetails.brand,
      variantLabel: productDetails.variantLabel,
      attributes: productDetails.attributes,
      isAvailable: productDetails.isAvailable,
      isPreOrder: productDetails.isPreOrder,
      productCategory: productDetails.productCategory,
      totalSold: 0,
      variants: [],
    };
    return variants.some((variant) => variant._id === productDetails._id)
      ? variants
      : [baseAsVariant, ...variants];
  }, [variants, productDetails]);

  // Left undefined until the user picks, so a product whose details arrive
  // asynchronously still defaults to its base variant once loaded.
  const [pickedVariantId, setPickedVariantId] = useState<string>();
  const selectedVariantId = pickedVariantId ?? productDetails?._id ?? "";

  const selectedVariant = variantOptions.find(
    (variant) => variant._id === selectedVariantId,
  );

  const selectVariant = useCallback((variant: SingleProductOfList) => {
    setPickedVariantId(variant._id);
  }, []);

  return { variantOptions, selectedVariant, selectedVariantId, selectVariant };
};
