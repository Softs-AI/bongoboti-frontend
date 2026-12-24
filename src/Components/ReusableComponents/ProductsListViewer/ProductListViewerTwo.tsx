"use client";
import { useActiveOffers } from "@/hooks/useActiveOffers";
import { getFlatOfferUnitDiscount } from "@/utils/offerPricing";
import ProductsListSkeleton from "@/Components/ReusableComponents/Loaders/ProductListSkeleton";
import { NoProductsFound } from "@/Components/ReusableComponents/NoResultFound/NoResultFound";
import { notLoggedInModal } from "@/Components/utils/commonModal";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleProductOfList } from "@/Types/productTypes";
import { trackAddToWishlist } from "@/lib/gtm";
import { addToWishListApi } from "@/services/wishlistServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateUserData } from "@/services/invalidateUserData";
import { useRouter } from "next/navigation";
import ProductCard, { ProductCardProps } from "./ProductCard";
import { useContext } from "react";
import { toast } from "react-hot-toast";

interface Props {
  productList?: SingleProductOfList[] | undefined;
  loading: boolean;
  accessToken: string;
  xxl?: number;
  xl?: number;
  lg?: number;
  md?: number;
  sm?: number;
  /** Replaces the grid's columns and gaps. */
  listClassName?: string;
  /** Draws each product; the standard tile when left out. */
  Card?: React.ComponentType<ProductCardProps>;
}
const ProductsListViewerTwo = ({
  productList,
  loading,
  accessToken,
  xxl,
  xl,
  lg,
  md,
  sm,
  listClassName,
  Card = ProductCard,
}: Props) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { wishlist, userHeaderDetails }: ContextDataType =
    useContext(LocalDataContext);
  const { flatDiscount } = useActiveOffers();

  const { api: AddToWishlistApi } = addToWishListApi();

  const { mutateAsync: addToWishlistMutateAsync } = useMutation(
    AddToWishlistApi,
    {
      onSuccess: () => {
        invalidateUserData(queryClient);
      },
    },
  );

  const handleAddToWishlist = async (product: SingleProductOfList) => {
    const productInfo = {
      productId: product._id,
    };

    if (accessToken) {
      toast.promise(
        addToWishlistMutateAsync(productInfo).then((res) => {
          trackAddToWishlist(
            {
              id: product.id,
              name: product.name,
              price: product.discountPrice,
              brand: product.brand,
              slug: product.slug,
              category: product.productCategory,
            },
            userHeaderDetails?.userDetails,
          );
          return res;
        }),
        {
          success: "Product Added to Wishlist Successful",
          error: "Error Adding Product to Wishlist",
          loading: "Adding Product to Wishlist",
        },
        {
          id: "add-to-wishlist-product",
        },
      );
    } else {
      notLoggedInModal(() => router.push(ROUTES.LOG_IN("")));
    }
  };

  return (
    <div>
      {!loading ? (
        <>
          {productList?.length ? (
            <div
              className={
                listClassName ??
                `grid gap-x-1.5 gap-y-3 md:gap-x-2 md:gap-y-4 2xl:grid-cols-${xxl} xl:grid-cols-${xl} lg:grid-cols-${lg} md:grid-cols-${md} sm:grid-cols-${sm} grid-cols-2 `
              }
            >
              {productList?.map((product: SingleProductOfList) => {
                const finalPrice =
                  product.discountPrice -
                  getFlatOfferUnitDiscount(product.discountPrice, flatDiscount);
                const isProductInWishlist = wishlist?.some(
                  (wishlistProduct: any) =>
                    wishlistProduct.productId === product.id,
                );
                return (
                  <Card
                    key={product.id}
                    product={product}
                    finalPrice={finalPrice}
                    offerLabel={flatDiscount?.label || "Offer"}
                    isInWishlist={isProductInWishlist}
                    onWishlist={() => handleAddToWishlist(product)}
                  />
                );
              })}
            </div>
          ) : (
            <NoProductsFound />
          )}
        </>
      ) : (
        <ProductsListSkeleton />
      )}
    </div>
  );
};

export default ProductsListViewerTwo;
