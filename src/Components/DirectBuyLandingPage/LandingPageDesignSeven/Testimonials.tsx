import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { FaStar } from "react-icons/fa";

export interface TestimonialsProps {
  reviewImages?: string[];
  rating?: number;
  reviewCount?: number;
}

/**
 * Reviews are stored as screenshot images (`reviewImages`), not
 * structured name/quote objects — the data model has no fields for a
 * reviewer's name or written quote, so this renders real proof photos
 * rather than fabricating testimonial copy.
 */
const Testimonials = ({
  reviewImages,
  rating,
  reviewCount,
}: TestimonialsProps) => {
  if (!reviewImages?.length) return null;

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2
            id="testimonials-heading"
            className="font-serif text-3xl tracking-tight text-[#241b1d] sm:text-4xl"
          >
            Loved by our customers
          </h2>
          {typeof rating === "number" && rating > 0 && (
            <div className="mt-4 flex items-center justify-center gap-2">
              <div
                className="flex items-center gap-0.5 text-[#b5143c]"
                role="img"
                aria-label={`Rated ${rating} out of 5`}
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <FaStar
                    key={i}
                    className="h-4 w-4"
                    aria-hidden="true"
                    style={{ opacity: i < Math.round(rating) ? 1 : 0.25 }}
                  />
                ))}
              </div>
              {Boolean(reviewCount) && (
                <span className="text-sm text-[#8A8078]">
                  {rating.toFixed(1)} · {reviewCount}{" "}
                  {reviewCount === 1 ? "review" : "reviews"}
                </span>
              )}
            </div>
          )}
        </div>

        <div
          className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="list"
        >
          {reviewImages.map((src, index) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src + index}
              src={generateProductImage(src)}
              alt={`Customer review screenshot ${index + 1}`}
              loading="lazy"
              decoding="async"
              role="listitem"
              className="h-72 w-auto flex-shrink-0 snap-center rounded-2xl border border-[#ecdfe2] object-cover shadow-[0_20px_40px_-25px_rgba(113, 38, 56,0.4)]"
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
