"use client";

import { formatDate } from "@/Components/utils/formatDate";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ROUTES } from "@/Routes";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { HomepageReviewCard } from "./homePageContentTypes";

interface Props {
  /**
   * Fetched on the server in `app/page.tsx`; no browser request here. Already
   * cut to the eight cards rendered below, and to the fields they read — the
   * reviewer's email address in particular never reaches the browser.
   */
  reviews?: HomepageReviewCard[];
}

const HomePageCustomerReviews = ({ reviews = [] }: Props) => {
  // console.log("reviews", reviews);
  const router = useRouter();
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  // close lightbox on Escape key
  useEffect(() => {
    if (!lightboxSrc) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxSrc(null);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightboxSrc]);

  if (!reviews.length) return null;

  return (
    <>
      {/* ── Lightbox overlay ─────────────────────────── */}
      {lightboxSrc && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setLightboxSrc(null)}
        >
          {/* close button */}
          <button
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white transition hover:bg-white/40"
            onClick={() => setLightboxSrc(null)}
            aria-label="Close image"
          >
            ✕
          </button>

          <div
            className="relative max-h-[90vh] max-w-[90vw] overflow-hidden rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={lightboxSrc}
              alt="Review image"
              width={900}
              height={900}
              className="max-h-[90vh] w-auto object-contain"
              priority
            />
          </div>
        </div>
      )}

      <section className="my-12">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">
            ⭐ What Our Customers Say
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Real feedback from our happy shoppers
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {reviews.map((review) => (
            <Link
              // The slug is the canonical URL; an unslugged older review still
              // resolves by id, which the API accepts either way.
              href={ROUTES.REVIEW_DETAILS(review.slug || review._id)}
              key={review._id}
              className="group flex flex-col rounded-2xl border bg-white shadow-sm transition hover:shadow-lg"
            >
              {/* Review image – full-width thumbnail */}
              {review.reviewImage ? (
                <div
                  className="relative w-full overflow-hidden rounded-t-2xl"
                  style={{ aspectRatio: "4/3" }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setLightboxSrc(generateProductImage(review.reviewImage));
                  }}
                >
                  <Image
                    src={generateProductImage(review.reviewImage)}
                    alt={`${review?.productId?.name} customer review photo`}
                    fill
                    className="object-cover transition duration-300 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                  {/* zoom hint */}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/20">
                    <span className="scale-75 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-gray-800 opacity-0 shadow transition group-hover:scale-100 group-hover:opacity-100">
                      🔍 View photo
                    </span>
                  </div>
                </div>
              ) : (
                <div
                  className="flex items-center justify-center rounded-t-2xl bg-gray-100"
                  style={{ aspectRatio: "4/3" }}
                >
                  <span className="text-3xl font-bold text-gray-300">
                    {review.reviewerName?.charAt(0)}
                  </span>
                </div>
              )}

              <div className="flex flex-1 flex-col p-4">
                {/* Reviewer */}
                <div className="flex items-center gap-3">
                  <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-gray-100">
                    <Image
                      src="https://img.freepik.com/premium-vector/young-man-avatar-character-due-avatar-man-vector-icon-cartoon-illustration_1186924-4438.jpg?semt=ais_hybrid&w=740"
                      alt="reviewer"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold leading-none">
                      {review.reviewerName}
                    </h4>
                    <p className="mt-0.5 text-xs text-gray-400">
                      {formatDate(review.createdAt)}
                    </p>
                  </div>
                </div>

                {/* Stars */}
                <div className="mt-2 flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span
                      key={i}
                      className={`text-base ${
                        i < review.rating ? "text-yellow-400" : "text-gray-200"
                      }`}
                    >
                      ★
                    </span>
                  ))}
                </div>

                {/* Message */}
                <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-gray-600">
                  {review.reviewMessage}
                </p>

                {/* Product chip */}
                <div
                  className="mt-3 flex items-center gap-2 rounded-xl bg-gray-50 p-2"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    router.push(ROUTES.PRODUCTS.VIEW(review?.productId?.slug));
                  }}
                >
                  <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-md">
                    <Image
                      src={generateProductImage(review.productId.mainImageUrl)}
                      alt={review.productId.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <p className="line-clamp-1 text-xs font-medium text-gray-700">
                    {review.productId.name}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
};

export default HomePageCustomerReviews;
