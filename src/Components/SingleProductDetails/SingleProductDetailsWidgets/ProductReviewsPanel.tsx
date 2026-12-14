"use client";

import Modal from "@/Components/ReusableComponents/Modal/Modal";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { getProductWiseReviewsApi } from "@/services/productsServices";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useState } from "react";
import { BiX } from "react-icons/bi";
import {
  FiChevronLeft,
  FiChevronRight,
  FiEdit3,
  FiMessageSquare,
} from "react-icons/fi";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide, useSwiper } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { productSerif } from "../serifFont";
import WriteReviewModal from "./WriteReviewModal";

const Stars = ({ rating, size = "text-sm" }: { rating: number; size?: string }) => (
  <span className={`inline-flex gap-0.5 ${size}`} aria-label={`${rating} out of 5`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <span key={n} className={n <= Math.round(rating) ? "text-amber-400" : "text-gray-300"}>
        ★
      </span>
    ))}
  </span>
);

const formatDate = (value?: string) =>
  value
    ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(
        new Date(value),
      )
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
        className={`whitespace-pre-line text-sm leading-relaxed text-[#2f3a33] ${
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
    ? reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviews.length
    : 0;

  return (
    <section className="min-w-0 overflow-hidden rounded-[28px] border border-[#ead8dc] bg-white p-5 md:p-7">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9a1133]">
        Customer voices
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <h2 className={`${productSerif.className} text-2xl font-medium text-[#1f2a24] md:text-[28px]`}>
          Reviews
        </h2>
        <button
          type="button"
          onClick={() => setIsWriting(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[#8a1538] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#851833]"
        >
          <FiEdit3 className="h-4 w-4" /> Write a review
        </button>
      </div>

      {isLoading ? (
        <div className="mt-5 h-48 animate-pulse rounded-2xl bg-[#f3e9eb]" />
      ) : reviews.length ? (
        <>
          <div className="mt-4 flex items-center gap-3">
            <span className={`${productSerif.className} text-3xl font-semibold text-[#1f2a24]`}>
              {average.toFixed(1)}
            </span>
            <span>
              <Stars rating={average} size="text-base" />
              <span className="block text-xs text-gray-500">
                Based on {reviews.length} review{reviews.length === 1 ? "" : "s"}
              </span>
            </span>
          </div>

          <div className="relative mt-4">
            <Swiper
              modules={[Pagination, Navigation, Autoplay]}
              slidesPerView={1}
              spaceBetween={16}
              autoHeight
              loop={reviews.length > 1}
              autoplay={reviews.length > 1 ? { delay: 6000, pauseOnMouseEnter: true } : false}
              pagination={{ clickable: true }}
              navigation={{ prevEl: ".rv-prev", nextEl: ".rv-next" }}
              className="product-reviews-slider !pb-8"
            >
              {reviews.map((review) => (
                <SwiperSlide key={review._id}>
                  <article className="rounded-2xl bg-[#f3e9eb] p-5">
                    <div className="flex items-center justify-between gap-3">
                      <Stars rating={review.rating} />
                      <span className="text-[11px] text-gray-500">{formatDate(review.createdAt)}</span>
                    </div>
                    <ReviewText text={review.reviewMessage} />
                    <div className="mt-4 flex items-end justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#8a1538] text-sm font-bold text-white">
                          {(review.reviewerName || "?").trim().charAt(0).toUpperCase()}
                        </span>
                        <span className="text-sm font-semibold text-[#1f2a24]">{review.reviewerName}</span>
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
        <div className="mt-5 flex flex-col items-center rounded-2xl bg-[#f3e9eb] px-6 py-8 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#8a1538] shadow-sm">
            <FiMessageSquare className="h-5 w-5" />
          </span>
          <p className="mt-4 text-base font-semibold text-[#1f2a24]">No reviews yet</p>
          <p className="mt-1 max-w-xs text-sm text-gray-600">
            Bought this one? Be the first to share how it looks and feels.
          </p>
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
