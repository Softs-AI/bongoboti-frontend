"use client";
import { buyNowDelayStyle } from "@/Components/utils/buyNowButton";
import OfferPrice from "@/Components/ReusableComponents/OfferPrice/OfferPrice";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { notLoggedInModal } from "@/Components/utils/commonModal";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleProductOfList } from "@/Types/productTypes";
import { trackAddToWishlist } from "@/lib/gtm";
import { addToWishListApi } from "@/services/wishlistServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateUserData } from "@/services/invalidateUserData";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useContext } from "react";
import toast from "react-hot-toast";
import { AiFillHeart, AiOutlineHeart } from "react-icons/ai";
import { FiArrowRight } from "react-icons/fi";
import SpinnerLoader from "../SpinnerLoader/SpinnerLoader";

interface Props {
  productList?: SingleProductOfList[] | undefined;
  loading: boolean;
  accessToken: string;
  /**
   * Fill the parent's height instead of stopping at 450/550px. The parent must
   * give it a definite height — see the related rail in
   * `SingleProductDetailsOverview`, which matches the product card beside it.
   */
  fillHeight?: boolean;
}

const VerticalProductListViewer = ({
  productList,
  accessToken,
  loading,
  fillHeight = false,
}: Props) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { wishlist, userHeaderDetails }: ContextDataType =
    useContext(LocalDataContext);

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
    <div
      className={`flex w-full flex-col gap-2 overflow-y-auto px-2 py-1 pr-1 shadow-lg ${
        fillHeight ? "h-full" : "max-h-[450px] 2xl:max-h-[550px]"
      }`}
    >
      {!loading ? (
        <>
          {productList?.length ? (
            <>
              {productList?.map((product: SingleProductOfList) => {
                const isProductInWishlist = wishlist?.some(
                  (wishlistProduct: any) =>
                    wishlistProduct.productId === product.id,
                );
                const canBuy = product.isAvailable || product.isPreOrder;
                return (
                  <Link
                    key={product.id}
                    href={ROUTES.PRODUCTS.VIEW(product?.slug)}
                    className="group block"
                  >
                    <div className="seasonal-card seasonal-card-sm relative flex w-full gap-3 rounded-2xl border border-[#eddadf] bg-white p-2 transition hover:border-[#da8da0] hover:shadow-[0_10px_24px_-14px_rgba(107,16,48,0.45)]">
                      <div className="relative aspect-saree w-[34%] self-start max-w-[120px] shrink-0 overflow-hidden rounded-xl bg-[#faf5f6]">
                        <Image
                          src={generateProductImage(product?.mainImageUrl)}
                          alt={product?.name ?? "Product image"}
                          height={200}
                          width={200}
                          className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                            canBuy ? "" : "opacity-60"
                          }`}
                        />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col py-0.5">
                        {product.brand ? (
                          <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-[#8a1538]">
                            {product.brand}
                          </p>
                        ) : null}
                        <span className="line-clamp-2 text-[13px] font-medium leading-5 text-gray-800 group-hover:text-[#6b1030]">
                          {product.name}
                        </span>
                        <div className="mt-1 flex items-start justify-between gap-1">
                          <OfferPrice
                            price={product.price}
                            discountPrice={product.discountPrice}
                            className="text-sm font-bold text-gray-900"
                            strikeClassName="ml-1 text-xs font-normal text-gray-400 line-through"
                            showTag
                          />
                          <button
                            type="button"
                            className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-500 transition hover:bg-[#faf3f5] hover:text-[#8a1538]"
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              handleAddToWishlist(product);
                            }}
                            aria-label="addToWishlistButton"
                          >
                            {isProductInWishlist ? (
                              <AiFillHeart className="text-lg text-[#8a1538]" />
                            ) : (
                              <AiOutlineHeart className="text-lg" />
                            )}
                          </button>
                        </div>
                        <div className="mt-auto pt-2">
                          {/* A span: the whole card is already the link. */}
                          <span
                            className="buy-now-btn flex h-9 text-[13px] w-full items-center justify-center gap-2 font-bold"
                            style={buyNowDelayStyle(product._id)}
                          >
                            View Details
                            <FiArrowRight className="view-arrow" aria-hidden />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </>
          ) : (
            <p>No Related Product</p>
          )}
        </>
      ) : (
        <SpinnerLoader />
      )}
    </div>
  );
};

export default VerticalProductListViewer;
