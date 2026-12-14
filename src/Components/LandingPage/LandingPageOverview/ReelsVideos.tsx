"use client";

import { useContext, useState } from "react";
import ReactPlayer from "react-player";
import { Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { getReelsApi, SingleReelDetails } from "@/services/bannerServices";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { invalidateUserData } from "@/services/invalidateUserData";
import { useRouter } from "next/navigation";
import SpinnerLoader from "@/Components/ReusableComponents/SpinnerLoader/SpinnerLoader";
import toast from "react-hot-toast";
import { SingleProductOfList } from "@/Types/productTypes";
import { addToCartApi } from "@/services/cartServices";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import AddToCartModal from "@/Components/ReusableComponents/AddToCartModal/AddToCartModal";
import Modal from "@/Components/ReusableComponents/Modal/Modal";
import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/Routes";
import { IoCartOutline } from "react-icons/io5";
import { notifyCartItemAdded } from "@/Components/utils/cartAddedEvent";

const ReelsVideos = ({ accessToken }: { accessToken: string }) => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { handleAddToLocalCart }: ContextDataType =
    useContext(LocalDataContext);

  const [playingReelId, setPlayingReelId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedProductInfo, setSelectedProductInfo] =
    useState<SingleProductOfList | null>(null);

  /* ---------------- GET REELS ---------------- */
  const { api: reelsApi, getKey } = getReelsApi();
  const { data: reels, isLoading } = useQuery(getKey(), reelsApi, {
    refetchOnWindowFocus: false,
  });

  /* ---------------- ADD TO CART ---------------- */
  const { api: addToCartApiFn } = addToCartApi();
  const { mutateAsync } = useMutation(addToCartApiFn, {
    onSuccess: () => invalidateUserData(queryClient),
  });

  const handleAddToCart = async (product: SingleProductOfList) => {
    const payload = {
      productId: product._id,
      quantity: 1,
      price: product.discountPrice,
    };

    if (accessToken) {
      toast.promise(
        mutateAsync(payload).then((res) => {
          notifyCartItemAdded({
            name: product?.name,
            imageUrl: product?.mainImageUrl,
            price: product?.discountPrice,
            quantity: 1,
          });
          return res;
        }),
        {
          loading: "Adding to cart...",
          success: "Product added to cart",
          error: "Failed to add product",
        },
      );
    } else {
      handleAddToLocalCart({ ...product, quantity: 1 });
      toast.success("Product added to cart");
    }
  };

  /* ---------------- UI ---------------- */
  if (isLoading) return <SpinnerLoader />;
  if (!reels?.results?.length) return null;

  return (
    <div className="relative w-full">
      <Swiper
        slidesPerView={5}
        spaceBetween={16}
        navigation
        pagination={{ clickable: true }}
        modules={[Navigation, Pagination]}
        onSlideChange={() => setPlayingReelId(null)}
        breakpoints={{
          320: { slidesPerView: 2, spaceBetween: 10 },
          640: { slidesPerView: 2, spaceBetween: 12 },
          768: { slidesPerView: 3, spaceBetween: 14 },
          1024: { slidesPerView: 4, spaceBetween: 16 },
          1280: { slidesPerView: 5, spaceBetween: 16 },
        }}
      >
        {reels.results.map((reel: SingleReelDetails) => {
          const isPlaying = playingReelId === reel._id;

          return (
            <SwiperSlide key={reel._id}>
              {/* VIDEO / THUMBNAIL */}
              <div
                className="relative aspect-[9/16] w-full cursor-pointer overflow-hidden rounded-lg bg-black"
                onMouseEnter={() => setPlayingReelId(reel._id)}
                onMouseLeave={() => setPlayingReelId(null)}
              >
                {/* Thumbnail */}
                {!isPlaying && (
                  <>
                    <Image
                      src={generateProductImage(reel.thumbnailUrl)}
                      alt={reel.productId?.name || "Reel thumbnail"}
                      fill
                      className="object-cover"
                    />

                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black/50">
                        <svg
                          className="ml-1 h-8 w-8 text-white"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </div>
                    </div>
                  </>
                )}

                {/* Video Player */}
                <ReactPlayer
                  url={generateProductImage(reel.videoUrl)}
                  playing={isPlaying}
                  loop
                  // muted
                  playsinline
                  width="100%"
                  height="100%"
                  controls={true}
                  style={{
                    position: "absolute",
                    inset: 0,
                    opacity: isPlaying ? 1 : 0,
                    pointerEvents: "none",
                  }}
                  config={{
                    file: {
                      attributes: {
                        style: {
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        },
                      },
                    },
                  }}
                />
              </div>

              {/* PRODUCT CARD */}
              <div className="mt-3 rounded-lg border bg-white p-3 shadow-sm">
                <Link
                  href={ROUTES.PRODUCTS.VIEW(reel?.productId?.slug)}
                  className="flex gap-3"
                >
                  <Image
                    src={generateProductImage(reel.productId?.mainImageUrl)}
                    alt={reel.productId?.name || "Product image"}
                    width={64}
                    height={64}
                    loading="lazy"
                    sizes="64px"
                    className="h-16 w-16 rounded-md object-cover"
                  />

                  <div className="flex-1">
                    <h3 className="line-clamp-2 text-sm font-semibold text-gray-900">
                      {reel.productId?.name}
                    </h3>

                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-base font-bold text-primary">
                        ৳{reel.productId?.discountPrice}
                      </span>
                      <span className="text-sm text-gray-400 line-through">
                        ৳{reel.productId?.price}
                      </span>
                    </div>
                  </div>
                </Link>

                <div className="mt-3 flex gap-2">
                  <button
                    aria-label="addToCartButton"
                    className="rounded-bl-sm rounded-br-md rounded-tl-md rounded-tr-sm bg-primary px-2 py-2 text-xs font-normal text-white hover:bg-orange-400 disabled:bg-slate-400 md:text-sm md:font-semibold"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      handleAddToCart(reel?.productId as SingleProductOfList);
                    }}
                    disabled={!reel.productId?.isAvailable}
                  >
                    <IoCartOutline className="text-lg" />
                  </button>

                  <button
                    className="flex-1 rounded-md border border-primary px-3 py-2 text-sm font-medium text-primary"
                    onClick={() =>
                      router.push(`/product/${reel.productId?.slug}`)
                    }
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>

      {/* ADD TO CART MODAL */}
      <Modal showModal={showModal} setShowModal={setShowModal}>
        {selectedProductInfo && (
          <AddToCartModal
            product={selectedProductInfo}
            handleClose={() => setShowModal(false)}
            accessToken={accessToken}
          />
        )}
      </Modal>
    </div>
  );
};

export default ReelsVideos;
