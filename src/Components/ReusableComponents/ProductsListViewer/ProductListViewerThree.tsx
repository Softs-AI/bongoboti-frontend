"use client";
import ProductsListSkeleton from "@/Components/ReusableComponents/Loaders/ProductListSkeleton";
import { NoProductsFound } from "@/Components/ReusableComponents/NoResultFound/NoResultFound";
import { notifyCartItemAdded } from "@/Components/utils/cartAddedEvent";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { discountPercentage } from "@/Components/utils/PriceCalculator";
import { notLoggedInModal } from "@/Components/utils/commonModal";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleProductOfList } from "@/Types/productTypes";
import { gtmDataLayerDataPass, trackAddToWishlist } from "@/lib/gtm";
import { addToCartApi } from "@/services/cartServices";
import { addToWishListApi } from "@/services/wishlistServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateUserData } from "@/services/invalidateUserData";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useContext, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { AiFillHeart, AiOutlineHeart } from "react-icons/ai";
import whiteLogo from "@/dummyImages/logo-white.png";
import {
  IoAdd,
  IoArrowBackOutline,
  IoBagHandleOutline,
  IoRemove,
} from "react-icons/io5";

const Modal = dynamic(
  () => import("@/Components/ReusableComponents/Modal/Modal"),
  { ssr: false },
);

const AddToCartModal = dynamic(
  () => import("../AddToCartModal/AddToCartModal"),
  {
    ssr: false,
    loading: () => <div className="min-h-[180px] w-full rounded-lg bg-white" />,
  },
);

interface Props {
  productList?: SingleProductOfList[] | undefined;
  loading: boolean;
  accessToken: string;
  xxl: number;
  xl: number;
  lg: number;
  md: number;
  sm: number;
}
const ProductsListViewerThree = ({
  productList,
  loading,
  accessToken,
  xxl,
  xl,
  lg,
  md,
  sm,
}: Props) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { wishlist, handleAddToLocalCart, userHeaderDetails }: ContextDataType =
    useContext(LocalDataContext);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<"cart" | "buyNow">("buyNow");
  const [selectedProductInfo, setSelectedProductInfo] =
    useState<SingleProductOfList>();
  const [quantities, setQuantities] = useState<Record<string, number>>({});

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

  // Create refs for each product
  const productImgRefs = useRef<(HTMLImageElement | null)[]>([]);

  const handleAddToCart = async (
    product: SingleProductOfList,
    imgRef?: HTMLImageElement | null,
    quantity = 1,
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
      quantity,
      price: product?.discountPrice,
    };

    const addToCartDataLayer = {
      event: "add_to_cart",
      value: product.discountPrice * quantity,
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
          quantity,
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
      handleAddToLocalCart({ ...product, quantity });
      toast.success("Product Added to cart Successful");
    }

    if (imgRef) {
      const { flyToCartAnimation } = await import(
        "@/Components/utils/flyToCartAnimation"
      );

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
    <div>
      {!loading ? (
        <>
          {productList?.length ? (
            <div
              className={`grid gap-3 2xl:grid-cols-${xxl} xl:grid-cols-${xl} lg:grid-cols-${lg} md:grid-cols-${md} sm:grid-cols-${sm} grid-cols-2 `}
            >
              {productList?.map((product: SingleProductOfList, idx: number) => {
                const isProductInWishlist = wishlist?.some(
                  (wishlistProduct: any) =>
                    wishlistProduct.productId === product.id,
                );
                const quantity = quantities[product.id] ?? 1;
                return (
                  <Link
                    key={product.id}
                    href={ROUTES.PRODUCTS.VIEW(product?.slug)}
                    // prefetch={false}
                  >
                    <div className="seasonal-card relative overflow-hidden rounded-[24px] border border-[#ecc3cd] bg-white p-3 pb-5 shadow-[0_10px_30px_rgba(38, 12, 19,0.12)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_36px_rgba(38, 12, 19,0.16)]">
                      <div className="relative h-[128px] rounded-[20px] bg-[#ff7a1a] px-4 pt-4">
                        <div className="flex items-center justify-between">
                          <button
                            aria-label="goBackButton"
                            className="hover:bg-white/15 rounded-full p-2 text-white/95 transition"
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              router.back();
                            }}
                          >
                            <IoArrowBackOutline className="text-lg" />
                          </button>
                          <Image
                            src={whiteLogo}
                            alt="Cart Icon"
                            width={20}
                            height={20}
                            className="h-10 w-full object-contain"
                          />
                          <button
                            aria-label="addToWishlistButton"
                            className="rounded-full bg-white/95 p-2 text-[#ff7a1a] shadow-sm transition hover:scale-105"
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              handleAddToWishlist(product);
                            }}
                          >
                            {isProductInWishlist ? (
                              <AiFillHeart className="text-lg text-red-500" />
                            ) : (
                              <AiOutlineHeart className="text-lg text-[#ff7a1a]" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="relative -mt-8 flex justify-center">
                        <Image
                          ref={(el) => (productImgRefs.current[idx] = el)}
                          src={
                            product?.mainImageUrl
                              ? generateProductImage(product.mainImageUrl)
                              : "/images/logo-emblem.png"
                          }
                          alt={product.name}
                          width={220}
                          height={220}
                          loading="lazy"
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                          className="h-[170px] w-[170px] rounded-2xl bg-white object-cover p-1 shadow-[0_10px_26px_rgba(0,0,0,0.18)]"
                        />
                      </div>

                      <div className="px-1 pt-5">
                        <p
                          className="min-h-[56px] text-[15px] font-semibold leading-[1.25] text-[#1f2328] hover:underline"
                          title={product.name}
                        >
                          {product?.name.length > 42
                            ? product.name.slice(0, 42) + "..."
                            : product.name}
                        </p>

                        {discountPercentage(
                          product.price,
                          product.discountPrice,
                        ) > 0 ? (
                          <p className="mt-1 text-[13px] font-semibold uppercase tracking-wide text-[#ff8a00]">
                            Save{" "}
                            {discountPercentage(
                              product.price,
                              product.discountPrice,
                            )}
                            %
                          </p>
                        ) : null}

                        <div className="mt-1 flex items-end gap-2">
                          {product.price !== product.discountPrice ? (
                            <span className="text-sm text-slate-400 line-through">
                              ৳{product.price}
                            </span>
                          ) : null}
                          <span className="text-3xl font-bold leading-none text-[#1f2328]">
                            ৳{product.discountPrice}
                          </span>
                        </div>

                        <p className="mt-2 line-clamp-2 min-h-[40px] text-sm leading-[1.25] text-slate-600">
                          {product.brand} {product.name} offers a balance of
                          elegance and durability.
                        </p>

                        <div className="mt-3 flex items-center justify-between">
                          <p className="text-sm font-medium text-slate-400">
                            Quantity
                          </p>
                          <div className="flex items-center gap-2">
                            <button
                              aria-label="decreaseQuantity"
                              className="h-7 w-7 rounded bg-slate-100 text-slate-700 transition hover:bg-slate-200"
                              onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                                setQuantities((prev) => ({
                                  ...prev,
                                  [product.id]: Math.max(
                                    1,
                                    (prev[product.id] ?? 1) - 1,
                                  ),
                                }));
                              }}
                            >
                              <IoRemove className="mx-auto text-sm" />
                            </button>
                            <span className="inline-flex h-7 min-w-[32px] items-center justify-center rounded bg-slate-100 px-2 text-sm font-semibold text-slate-800">
                              {quantity}
                            </span>
                            <button
                              aria-label="increaseQuantity"
                              className="h-7 w-7 rounded bg-slate-100 text-slate-700 transition hover:bg-slate-200"
                              onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                                setQuantities((prev) => ({
                                  ...prev,
                                  [product.id]: Math.min(
                                    20,
                                    (prev[product.id] ?? 1) + 1,
                                  ),
                                }));
                              }}
                            >
                              <IoAdd className="mx-auto text-sm" />
                            </button>
                          </div>
                        </div>

                        <button
                          aria-label="addToCartButton"
                          className="mt-4 w-full rounded-full bg-[#ff7a1a] py-3 text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-[#f16905] disabled:bg-slate-400"
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            handleAddToCart(
                              product,
                              productImgRefs.current[idx],
                              quantity,
                            );
                          }}
                          disabled={!product.isAvailable && !product.isPreOrder}
                        >
                          Add To Cart
                        </button>
                      </div>
                    </div>
                  </Link>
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
      {showModal && selectedProductInfo ? (
        <Modal showModal={showModal} setShowModal={setShowModal}>
          <div className="flex w-full items-center justify-center">
            <AddToCartModal
              product={selectedProductInfo}
              mode={modalMode}
              handleClose={() => setShowModal(false)}
              accessToken={accessToken}
            />
          </div>
        </Modal>
      ) : null}
    </div>
  );
};

export default ProductsListViewerThree;
