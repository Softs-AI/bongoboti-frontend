"use client";
import Link from "next/link";
import { IoCartOutline } from "react-icons/io5";
import { FiTrash2 } from "react-icons/fi";
import OfferPrice from "@/Components/ReusableComponents/OfferPrice/OfferPrice";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleWishlistItem } from "@/Types/wishlistTypes";
import { removeFromWishlist } from "@/services/wishlistServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateUserData } from "@/services/invalidateUserData";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useContext } from "react";
import { toast } from "react-hot-toast";
import { NoWishlistFound } from "../ReusableComponents/NoResultFound/NoResultFound";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import TitleViewer from "../ReusableComponents/TitleViewer/TitleViewer";
import { deleteModal, notLoggedInModal } from "../utils/commonModal";
import { generateProductImage } from "../utils/GenerateProductImage";
import { addToCartApi } from "@/services/cartServices";
import { notifyCartItemAdded } from "@/Components/utils/cartAddedEvent";

interface Props {
  accessToken: string;
}
const WishlistPageOverview = ({ accessToken }: Props) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { wishlist, isWishlistLoading }: ContextDataType =
    useContext(LocalDataContext);

  const { api: AddToCartApi } = addToCartApi();

  const { mutateAsync: addToCartMutateAsync } = useMutation(AddToCartApi, {
    onSuccess: () => {
      invalidateUserData(queryClient);
    },
  });

  const handleAddToCart = async (
    id: string,
    product?: { name?: string; mainImageUrl?: string; discountPrice?: number },
  ) => {
    const productInfo = {
      productId: id || "",
      quantity: 1,
    };

    if (accessToken) {
      toast.promise(
        addToCartMutateAsync(productInfo).then((res) => {
          notifyCartItemAdded({
            name: product?.name,
            imageUrl: product?.mainImageUrl,
            price: product?.discountPrice,
            quantity: 1,
          });
          return res;
        }),
        {
          success: "Product Added to cart Successful",
          error: "Error Adding Product to cart",
          loading: "Adding Product to cart",
        },
        {
          id: "add-to-cart-product",
        },
      );
    }
  };

  const { api: DeleteFromWishlistApi } = removeFromWishlist();

  const { mutateAsync: removeFromWishlistMutateAsync } = useMutation(
    DeleteFromWishlistApi,
    {
      onSuccess: () => {
        invalidateUserData(queryClient);
      },
    },
  );

  const handleDeleteFromWishlist = (id: string) => {
    if (accessToken) {
      deleteModal("wishlist", () =>
        toast.promise(
          removeFromWishlistMutateAsync(id),
          {
            success: "Product removed from wishlist Successful",
            error: "Error removing Product from wishlist",
            loading: "Removing Product from wishlist",
          },
          {
            id: "remove-from-checkout",
          },
        ),
      );
    } else {
      notLoggedInModal(() => router.push(ROUTES.LOG_IN("")));
    }
  };
  return (
    <div className="container mx-auto py-4 md:py-8">
      <TitleViewer titleTwo="Wishlist" titleOne="" seeAllButton={false} />
      {!isWishlistLoading ? (
        <>
          {wishlist?.length ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
              {wishlist?.map((product: SingleWishlistItem) => (
                <div
                  key={product._id}
                  className="group flex gap-3 rounded-2xl border border-[#eddadf] bg-white p-2.5 transition hover:border-[#da8da0] hover:shadow-[0_10px_24px_-14px_rgba(107, 16, 48,0.45)] md:gap-4 md:p-3"
                >
                  <Link
                    href={ROUTES.PRODUCTS.VIEW(product?.productId?.slug)}
                    className="relative aspect-square w-28 shrink-0 overflow-hidden rounded-xl bg-[#faf5f6] md:w-36"
                  >
                    <Image
                      src={generateProductImage(product?.productId?.mainImageUrl)}
                      alt={product?.productId?.name}
                      fill
                      sizes="144px"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    {product?.productId?.brand ? (
                      <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-[#8a1538] md:text-[11px]">
                        {product.productId.brand}
                      </p>
                    ) : null}
                    <Link
                      href={ROUTES.PRODUCTS.VIEW(product?.productId?.slug)}
                      className="line-clamp-2 text-sm font-medium leading-5 text-gray-800 hover:text-[#6b1030] md:text-base"
                    >
                      {product?.productId?.name}
                    </Link>
                    <div className="mt-1.5">
                      <OfferPrice
                        price={product?.productId?.price}
                        discountPrice={product?.productId?.discountPrice}
                        className="text-base font-bold text-gray-900 md:text-lg"
                        strikeClassName="ml-1 text-xs font-normal text-gray-400 line-through"
                        showTag
                      />
                    </div>
                    <div className="mt-auto flex gap-2 pt-3">
                      <button
                        type="button"
                        className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary text-sm font-semibold text-white transition hover:bg-[#6b1030]"
                        onClick={() =>
                          handleAddToCart(product?.productId?._id, product?.productId)
                        }
                      >
                        <IoCartOutline className="text-base" /> Add to cart
                      </button>
                      <button
                        type="button"
                        aria-label="Remove from wishlist"
                        title="Remove from wishlist"
                        className="flex h-9 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500"
                        onClick={() => handleDeleteFromWishlist(product._id)}
                      >
                        <FiTrash2 className="text-base" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <NoWishlistFound />
          )}
        </>
      ) : (
        <SpinnerLoader />
      )}
    </div>
  );
};

export default WishlistPageOverview;
