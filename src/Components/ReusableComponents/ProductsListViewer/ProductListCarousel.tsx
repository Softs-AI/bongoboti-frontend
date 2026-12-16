"use client";
import { buyNowDelayStyle } from "@/Components/utils/buyNowButton";
import { FiZap } from "react-icons/fi";
import { trackAddToWishlist } from "@/lib/gtm";
import { discountPercentage } from "@/Components/utils/PriceCalculator";
import { notLoggedInModal } from "@/Components/utils/commonModal";
import { ROUTES } from "@/Routes";
import { SingleProductOfList } from "@/Types/productTypes";
import { addToWishListApi } from "@/services/wishlistServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateUserData } from "@/services/invalidateUserData";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useContext, useState, useRef } from "react";
import { toast } from "react-hot-toast";
import { AiFillHeart, AiOutlineHeart } from "react-icons/ai";
import AddToCartModal from "../AddToCartModal/AddToCartModal";

import ProductsListSkeleton from "@/Components/ReusableComponents/Loaders/ProductListSkeleton";
import Modal from "@/Components/ReusableComponents/Modal/Modal";
import { NoProductsFound } from "@/Components/ReusableComponents/NoResultFound/NoResultFound";
import ScrollRevealWrapper from "@/Components/ReusableComponents/ScrollRevealWrapper/ScrollRevealWrapper";
import { notifyCartItemAdded } from "@/Components/utils/cartAddedEvent";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { addToCartApi } from "@/services/cartServices";
import Link from "next/link";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { flyToCartAnimation } from "@/Components/utils/flyToCartAnimation";

type Props = {
  productList?: SingleProductOfList[] | undefined;
  loading: boolean;
  accessToken: string;
};
const ProductsListCarousel = ({ productList, loading, accessToken }: Props) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { wishlist, handleAddToLocalCart, userHeaderDetails }: ContextDataType =
    useContext(LocalDataContext);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<"cart" | "buyNow">("buyNow");
  const [selectedProductInfo, setSelectedProductInfo] =
    useState<SingleProductOfList>();

  const { api: AddToWishlistApi } = addToWishListApi();

  const { mutateAsync: addToWishlistMutateAsync } = useMutation(
    AddToWishlistApi,
    {
      onSuccess: () => {
        // refetch();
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

  const productImgRefs = useRef<(HTMLImageElement | null)[]>([]);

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
    <ScrollRevealWrapper>
      {!loading ? (
        <>
          {productList?.length ? (
            <Swiper
              effect="coverflow"
              grabCursor={true}
              centeredSlides={false}
              slidesPerView={2}
              spaceBetween={6}
              coverflowEffect={{
                rotate: 0,
                stretch: 10,
                depth: 100,
                modifier: 1,
                slideShadows: true,
              }}
              pagination={{ clickable: true }}
              className="mySwiper"
              autoplay={{
                delay: 3000,
                disableOnInteraction: false,
                reverseDirection: false,
              }}
              loop={true}
              breakpoints={{
                1024: {
                  slidesPerView: 4,
                },
                768: {
                  slidesPerView: 2,
                },
              }}
              modules={[Autoplay]}
            >
              {productList?.map((product: SingleProductOfList, idx: number) => {
                const isProductInWishlist = wishlist?.some(
                  (wishlistProduct: any) =>
                    wishlistProduct.productId === product.id,
                );
                return (
                  <SwiperSlide key={product.id}>
                    <Link href={ROUTES.PRODUCTS.VIEW(product?.slug)}>
                      <div className="seasonal-card relative overflow-hidden rounded-lg border border-gray-300 pb-0 shadow-md hover:border-[#8a1538]">
                        <div className="relative  rounded-t-lg border-gray-200 bg-[#F4F4F4]">
                          {/* Image */}
                          <Image
                            ref={(el) => (productImgRefs.current[idx] = el)}
                            src={generateProductImage(product.mainImageUrl)}
                            alt={product.name}
                            width={100}
                            height={100}
                            className="h-44 w-full transform rounded-t-lg transition-all duration-700 ease-in-out hover:scale-110 md:h-56"
                          />

                          <div className="seasonal-badge-wrap absolute right-0 top-0">
                            {discountPercentage(
                              product.price,
                              product.discountPrice,
                            ) > 0 ? (
                              <p className="seasonal-badge relative rounded-bl-lg rounded-tr-lg bg-primary px-2 py-2  text-xs font-semibold text-white">
                                {discountPercentage(
                                  product.price,
                                  product.discountPrice,
                                )}
                                %
                                <br />
                                OFF
                              </p>
                            ) : (
                              ""
                            )}
                            {/* {product?.deal ? (
                          <p className="text-sm font-semibold  bg-red-500 text-white rounded-2xl  px-4 py-1 mt-1">
                            {product.deal}
                          </p>
                        ) : (
                          ""
                        )} */}
                          </div>
                        </div>
                        <div className="px-1 pb-0 pt-3 md:px-2">
                          <p className="mb-2 h-8 text-xs font-semibold text-black hover:cursor-pointer hover:underline md:h-10">
                            {product?.name}
                          </p>
                          <div className="mt-4 flex items-center justify-between md:mt-0">
                            <h2 className="text-lg font-semibold md:text-xl">
                              ৳ {product.discountPrice}{" "}
                              {product.price !== product.discountPrice ? (
                                <span className="text-xs text-slate-500 line-through md:text-sm">
                                  ৳{product.price}
                                </span>
                              ) : (
                                ""
                              )}
                            </h2>
                            <button
                              className="rounded-lg bg-white p-1"
                              onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                                handleAddToWishlist(product);
                              }}
                            >
                              {isProductInWishlist ? (
                                <AiFillHeart
                                  className={`text-2xl ${
                                    isProductInWishlist
                                      ? "text-red-500"
                                      : "text-black"
                                  }`}
                                />
                              ) : (
                                <AiOutlineHeart
                                  className={`text-2xl ${
                                    isProductInWishlist
                                      ? "text-red-500"
                                      : "text-black"
                                  }`}
                                />
                              )}
                            </button>
                          </div>

                          {/* Add to Cart Button */}
                        </div>
                        <div className="flex gap-1">
                          <button
                            className=" mt-4 w-full rounded-bl-md bg-primary py-2 text-xs font-semibold text-white hover:bg-orange-400"
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              handleAddToCart(
                                product,
                                productImgRefs.current[idx],
                              );
                            }}
                          >
                            Add to Cart
                          </button>
                          <button
                            className="buy-now-btn mt-4 flex w-full items-center justify-center gap-1.5 rounded-br-md py-2 text-xs font-semibold text-white transition hover:brightness-110"
                            style={buyNowDelayStyle(product._id)}
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              setSelectedProductInfo(product);
                              setModalMode("buyNow");
                              setShowModal(true);
                            }}
                          >
                            <FiZap className="h-3.5 w-3.5 shrink-0" aria-hidden />
                            {product.isPreOrder ? "Pre-Order" : "Buy Now"}
                          </button>
                        </div>
                      </div>
                    </Link>
                  </SwiperSlide>
                );
              })}
            </Swiper>
          ) : (
            <NoProductsFound />
          )}
        </>
      ) : (
        <ProductsListSkeleton />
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
    </ScrollRevealWrapper>
  );
};

export default ProductsListCarousel;
