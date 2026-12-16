"use client";
import { buyNowDelayStyle } from "@/Components/utils/buyNowButton";
import { FiZap } from "react-icons/fi";
import OfferPrice from "@/Components/ReusableComponents/OfferPrice/OfferPrice";
import { notifyCartItemAdded } from "@/Components/utils/cartAddedEvent";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { notLoggedInModal } from "@/Components/utils/commonModal";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleProductOfList } from "@/Types/productTypes";
import { gtmDataLayerDataPass, trackAddToWishlist } from "@/lib/gtm";
import { addToCartApi } from "@/services/cartServices";
import { addToWishListApi } from "@/services/wishlistServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateUserData } from "@/services/invalidateUserData";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useContext, useState, useRef } from "react";
import toast from "react-hot-toast";
import { AiFillHeart, AiOutlineHeart } from "react-icons/ai";
import { IoCartOutline } from "react-icons/io5";
import AddToCartModal from "../AddToCartModal/AddToCartModal";
import Modal from "../Modal/Modal";
import SpinnerLoader from "../SpinnerLoader/SpinnerLoader";
import { flyToCartAnimation } from "@/Components/utils/flyToCartAnimation";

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
  const { wishlist, handleAddToLocalCart, userHeaderDetails }: ContextDataType =
    useContext(LocalDataContext);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<"cart" | "buyNow">("buyNow");
  const [selectedProductInfo, setSelectedProductInfo] =
    useState<SingleProductOfList>();
  const productImgRefs = useRef<(HTMLImageElement | null)[]>([]);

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

  const { api: AddToCartApi } = addToCartApi();

  const { mutateAsync: addToCartMutateAsync } = useMutation(AddToCartApi, {
    onSuccess: () => {
      invalidateUserData(queryClient);
    },
  });

  const handleAddToCart = async (
    product: SingleProductOfList,
    imgRef?: HTMLImageElement | null,
  ) => {
    // Variant products need an explicit choice, so the modal takes over
    // instead of silently adding the base product.
    if (product?.variants?.length) {
      setSelectedProductInfo(product);
      setModalMode("cart");
      setShowModal(true);
      return;
    }

    const productInfo = {
      productId: product?._id || "",
      quantity: 1,
      price: product?.discountPrice,
    };

    const addToCartDataLayer = {
      event: "add_to_cart",
      value: product.discountPrice,
      user_log_in_status: userHeaderDetails?.userDetails?.name
        ? "logged in"
        : "not logged in",
      user_id: userHeaderDetails?.userDetails?._id ?? "",
      user_name: userHeaderDetails?.userDetails?.name ?? "",
      user_phone_number: userHeaderDetails?.userDetails?.mobileNumber ?? "",
      user_email: userHeaderDetails?.userDetails?.email ?? "",
      user_zip: userHeaderDetails?.userDetails?.zipCode ?? "",
      user_district: userHeaderDetails?.userDetails?.district ?? "",
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          price: product.discountPrice,
          item_brand: product.brand,
          slug: product.slug,
          sku: product?.id?.replace(/^[A-Z]+-/, ""),
          item_category: product.productCategory,
        },
      ],
    };
    gtmDataLayerDataPass(addToCartDataLayer);

    if (accessToken) {
      toast.promise(
        // Announce only once the add has actually resolved, so the prompt never
        // appears for a request that failed.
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
    } else {
      handleAddToLocalCart({ ...product, quantity: 1 });
      toast.success("Product Added to cart Successful");
    }

    if (imgRef) {
      flyToCartAnimation({
        imgRef: imgRef,
        product: {
          name: product.name,
          price: product.discountPrice,
          imageUrl: generateProductImage(product.mainImageUrl),
        },
      });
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
              {productList?.map((product: SingleProductOfList, idx: number) => {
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
                    <div className="seasonal-card seasonal-card-sm relative flex w-full gap-3 rounded-2xl border border-[#eddadf] bg-white p-2 transition hover:border-[#da8da0] hover:shadow-[0_10px_24px_-14px_rgba(107, 16, 48,0.45)]">
                      <div className="relative aspect-square w-[34%] max-w-[120px] shrink-0 overflow-hidden rounded-xl bg-[#faf5f6]">
                        <Image
                          src={generateProductImage(product?.mainImageUrl)}
                          alt={product?.name ?? "Product image"}
                          height={200}
                          width={200}
                          className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                            canBuy ? "" : "opacity-60"
                          }`}
                          ref={(el) => (productImgRefs.current[idx] = el)}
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
                            className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-500 transition hover:bg-red-50 hover:text-red-500"
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              handleAddToWishlist(product);
                            }}
                            aria-label="addToWishlistButton"
                          >
                            {isProductInWishlist ? (
                              <AiFillHeart className="text-lg text-red-500" />
                            ) : (
                              <AiOutlineHeart className="text-lg" />
                            )}
                          </button>
                        </div>
                        <div className="mt-auto flex gap-1.5 pt-2">
                          <button
                            type="button"
                            title="Add to cart"
                            className="flex h-8 w-9 shrink-0 items-center justify-center rounded-lg border border-[#da8da0] text-[#6b1030] transition hover:border-[#8a1538] hover:bg-[#faf3f5] disabled:cursor-not-allowed disabled:border-gray-200 disabled:text-gray-300"
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              handleAddToCart(
                                product,
                                productImgRefs.current[idx],
                              );
                            }}
                            disabled={!canBuy}
                            aria-label="addToCartButton"
                          >
                            <IoCartOutline className="text-base" />
                          </button>
                          <button
                            type="button"
                            className="buy-now-btn flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold text-white transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed"
                            style={buyNowDelayStyle(product._id)}
                            aria-label="buyNowButton"
                            disabled={!canBuy}
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              setSelectedProductInfo(product);
                              setModalMode("buyNow");
                              setShowModal(true);
                            }}
                          >
                            <FiZap className="h-3.5 w-3.5 shrink-0" aria-hidden />
                            {!canBuy ? "Sold out" : product.isPreOrder ? "Pre-Order" : "Buy Now"}
                          </button>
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
      <Modal showModal={showModal} setShowModal={setShowModal}>
        <div className="flex w-full items-center justify-center">
          <AddToCartModal
            product={selectedProductInfo!}
            mode={modalMode}
            handleClose={() => setShowModal(false)}
            accessToken={accessToken}
          />
        </div>
      </Modal>
    </div>
  );
};

export default VerticalProductListViewer;
