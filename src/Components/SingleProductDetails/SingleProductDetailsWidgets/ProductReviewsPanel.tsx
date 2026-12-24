"use client";

import Modal from "@/Components/ReusableComponents/Modal/Modal";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { getProductWiseReviewsApi } from "@/services/productsServices";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useState } from "react";
import { BiX } from "react-icons/bi";
import { FiChevronLeft, FiChevronRight, FiEdit3 } from "react-icons/fi";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide, useSwiper } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { displayFont } from "@/utils/displayFont";
import WriteReviewModal from "./WriteReviewModal";

const Stars = ({
  rating,
  size = "text-sm",
}: {
  rating: number;
  size?: string;
}) => (
  <span
    className={`inline-flex gap-0.5 ${size}`}
    aria-label={`${rating} out of 5`}
  >
    {[1, 2, 3, 4, 5].map((n) => (
      <span
        key={n}
        className={
          n <= Math.round(rating) ? "text-[#c9973f]" : "text-[#e8d7db]"
        }
      >
        ★
      </span>
    ))}
  </span>
);

const formatDate = (value?: string) =>
  value
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(value))
    : "";

/**
 * "Customer voices": the product's reviews as a slider (or an empty state),
 * with a Write-a-review button.
 */
/** Long reviews show the first few lines with a "See more" toggle. */
const REVIEW_PREVIEW_CHARS = 220;

const ReviewText = ({ text = "" }: { text?: string }) => {
  const swiper = useSwiper();
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > REVIEW_PREVIEW_CHARS;

  const toggle = () => {
    const next = !expanded;
    setExpanded(next);
    // Reading a long review: stop the slider moving on, and let it resize.
    if (next) swiper?.autoplay?.stop();
    requestAnimationFrame(() => swiper?.updateAutoHeight(200));
  };

  return (
    <div className="mt-3">
      <p
        className={`m-0 whitespace-pre-line text-base leading-relaxed text-[#4a3d41] lg:text-lg ${
          isLong && !expanded ? "line-clamp-5" : ""
        }`}
      >
        “{text}”
      </p>
      {isLong ? (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={expanded}
          className="mt-1.5 text-sm font-semibold text-[#8a1538] transition hover:text-[#6b1030]"
        >
          {expanded ? "See less" : "See more"}
        </button>
      ) : null}
    </div>
  );
};

const ProductReviewsPanel = ({ productId }: { productId: string }) => {
  const [isWriting, setIsWriting] = useState(false);
  const [photo, setPhoto] = useState("");
  const { api, getKey } = getProductWiseReviewsApi(productId);
  const { data, isLoading, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    enabled: Boolean(productId),
  });

  const reviews = data?.reviews ?? [];
  const average = reviews.length
    ? reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) /
      reviews.length
    : 0;

  const writeButton = (
    <button
      type="button"
      onClick={() => setIsWriting(true)}
      className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-[#5f0e27] px-6 text-base font-semibold text-white transition-colors hover:bg-[#8a1538] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a1538]"
    >
      <FiEdit3 aria-hidden className="h-4 w-4" /> Write a review
    </button>
  );

  return (
    <section className="mt-12 grid items-center gap-x-16 gap-y-6 rounded-2xl bg-[#fbf4f5] px-5 py-8 sm:px-8 lg:mt-20 lg:grid-cols-[4fr_7fr] lg:px-14 lg:py-12">
      <div>
        <h2
          className={`${displayFont.className} m-0 text-[25px] font-medium leading-tight text-[#5f0e27] lg:text-[clamp(30px,2.3vw,40px)]`}
        >
          Reviews
        </h2>
        {reviews.length ? (
          <div className="mt-4 flex items-center gap-4">
            <span
              className={`${displayFont.className} text-[44px] font-semibold leading-none text-[#2b1016] [font-variant-numeric:lining-nums]`}
            >
              {average.toFixed(1)}
            </span>
            <span>
              <Stars rating={average} size="text-lg" />
              <span className="block text-sm text-[#6d5a60]">
                Based on {reviews.length} review
                {reviews.length === 1 ? "" : "s"}
              </span>
            </span>
          </div>
        ) : null}
        {reviews.length ? <div className="mt-6">{writeButton}</div> : null}
      </div>

      {isLoading ? (
        <div className="h-12 animate-pulse rounded-2xl bg-[#f3dfe4]" />
      ) : reviews.length ? (
        <>
          <div className="relative min-w-0">
            <Swiper
              modules={[Pagination, Navigation, Autoplay]}
              slidesPerView={1}
              spaceBetween={16}
              autoHeight
              loop={reviews.length > 1}
              autoplay={
                reviews.length > 1
                  ? { delay: 6000, pauseOnMouseEnter: true }
                  : false
              }
              pagination={{ clickable: true }}
              navigation={{ prevEl: ".rv-prev", nextEl: ".rv-next" }}
              className="product-reviews-slider !pb-8"
            >
              {reviews.map((review) => (
                <SwiperSlide key={review._id}>
                  <article className="rounded-2xl bg-white p-5 lg:p-7">
                    <div className="flex items-center justify-between gap-3">
                      <Stars rating={review.rating} />
                      <span className="text-sm text-[#80606a]">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>
                    <ReviewText text={review.reviewMessage} />
                    <div className="mt-4 flex items-end justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#8a1538] text-sm font-bold text-white">
                          {(review.reviewerName || "?")
                            .trim()
                            .charAt(0)
                            .toUpperCase()}
                        </span>
                        <span className="text-sm font-semibold text-[#2b1016]">
                          {review.reviewerName}
                        </span>
                      </div>
                      {review.reviewImage ? (
                        <button
                          type="button"
                          onClick={() => setPhoto(review.reviewImage)}
                          aria-label="View the reviewer's photo"
                          className="relative block h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white shadow-sm"
                        >
                          <Image
                            src={generateProductImage(review.reviewImage)}
                            alt=""
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </button>
                      ) : null}
                    </div>
                  </article>
                </SwiperSlide>
              ))}
            </Swiper>
            {reviews.length > 1 ? (
              <div className="absolute bottom-0 right-0 z-10 flex gap-1.5">
                <button
                  type="button"
                  aria-label="Previous review"
                  className="rv-prev flex h-8 w-8 items-center justify-center rounded-full border border-[#e2d0d5] bg-white text-[#8a1538] transition hover:bg-[#f3e9eb]"
                >
                  <FiChevronLeft />
                </button>
                <button
                  type="button"
                  aria-label="Next review"
                  className="rv-next flex h-8 w-8 items-center justify-center rounded-full border border-[#e2d0d5] bg-white text-[#8a1538] transition hover:bg-[#f3e9eb]"
                >
                  <FiChevronRight />
                </button>
              </div>
            ) : null}
          </div>
        </>
      ) : (
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <p className="m-0 max-w-[30em] text-base leading-relaxed text-[#4a3d41] lg:text-lg">
            No reviews yet. Bought this one? Be the first to share how it looks
            and feels.
          </p>
          {writeButton}
        </div>
      )}

      <WriteReviewModal
        productId={productId}
        isAddReviewModalOpen={isWriting}
        setIsAddReviewModalOpen={setIsWriting}
        onSubmitted={refetch}
      />

      <Modal showModal={Boolean(photo)} setShowModal={() => setPhoto("")}>
        <div className="relative max-h-[85vh] w-[90vw] max-w-xl rounded-2xl bg-white p-3">
          <button
            type="button"
            onClick={() => setPhoto("")}
            aria-label="Close photo"
            className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-1 shadow"
          >
            <BiX className="text-2xl" />
          </button>
          {photo ? (
            <Image
              src={generateProductImage(photo)}
              alt="Customer review photo"
              width={800}
              height={800}
              className="h-auto max-h-[80vh] w-full rounded-xl object-contain"
            />
          ) : null}
        </div>
      </Modal>
    </section>
  );
};

export default ProductReviewsPanel;
