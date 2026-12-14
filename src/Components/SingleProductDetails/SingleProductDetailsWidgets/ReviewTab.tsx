import Modal from "@/Components/ReusableComponents/Modal/Modal";
import WriteReviewModal from "./WriteReviewModal";
import SpinnerLoader from "@/Components/ReusableComponents/SpinnerLoader/SpinnerLoader";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { getProductWiseReviewsApi } from "@/services/productsServices";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useState } from "react";
import { BiX } from "react-icons/bi";
import { GoScreenFull } from "react-icons/go";
import StarRatings from "react-star-ratings";

interface Props {
  productId: string;
}

const ReviewTab = ({ productId }: Props) => {
  const [isAddReviewModalOpen, setIsAddReviewModalOpen] = useState(false);
  const [isImageFullScreenModalOpen, setIsImageFullScreenModalOpen] =
    useState<boolean>(false);
  const [selectedImage, setSelectedImage] = useState<string>("");

  const { api: searchResultApi, getKey: searchResultKey } =
    getProductWiseReviewsApi(productId);

  const { data, isLoading, refetch } = useQuery(
    searchResultKey(),
    searchResultApi,
    {
      refetchOnWindowFocus: false,
      enabled: Boolean(productId.length),
    },
  );


  return (
    <div className="mt-6">
      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            Customer Reviews
          </h2>
          <p className="text-sm text-gray-500">
            {isLoading
              ? "Loading reviews..."
              : `${data?.reviews?.length ?? 0} review${
                  (data?.reviews?.length ?? 0) === 1 ? "" : "s"
                } found`}
          </p>
        </div>

        <button
          type="button"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-md"
          onClick={() => setIsAddReviewModalOpen(true)}
        >
          Add Review
        </button>
      </div>

      {isLoading ? (
        <SpinnerLoader />
      ) : data?.reviews?.length ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data?.reviews.map((review) => (
            <div
              className="flex h-full flex-col gap-3 rounded-xl border border-gray-100 bg-white p-5 shadow-md transition-transform hover:scale-[1.02]"
              key={review._id}
            >
              <div className="flex items-center gap-x-3 border-b border-dashed border-gray-200 pb-4">
                <Image
                  src="https://img.freepik.com/premium-vector/young-man-avatar-character-due-avatar-man-vector-icon-cartoon-illustration_1186924-4438.jpg?semt=ais_hybrid&w=740"
                  alt="reviewer"
                  className="h-12 w-12 rounded-full object-cover"
                  height={48}
                  width={48}
                />
                <div>
                  <h4 className="text-base font-semibold text-gray-800">
                    {review.reviewerName}
                  </h4>
                  <StarRatings
                    rating={review.rating}
                    starRatedColor="gold"
                    numberOfStars={5}
                    starDimension="22px"
                    starSpacing="2px"
                    name="rating"
                  />
                </div>
              </div>

              <p className="mt-2 text-sm text-gray-700">
                {review.reviewMessage}
              </p>

              {review?.reviewImage && (
                <div className="relative mt-2 w-fit">
                  <Image
                    src={generateProductImage(review.reviewImage)}
                    alt="review"
                    height={120}
                    width={120}
                    className="h-24 w-24 rounded-lg border object-cover"
                  />
                  <button
                    type="button"
                    className="absolute bottom-1 right-1 rounded bg-white p-1 shadow"
                    onClick={() => {
                      setSelectedImage(review.reviewImage);
                      setIsImageFullScreenModalOpen(true);
                    }}
                  >
                    <GoScreenFull className="text-lg" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white px-4 py-8 text-center shadow-sm">
          <h3 className="text-base font-semibold text-gray-800">
            No reviews yet
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Be the first to review this product.
          </p>
        </div>
      )}

      <WriteReviewModal
        productId={productId}
        isAddReviewModalOpen={isAddReviewModalOpen}
        setIsAddReviewModalOpen={setIsAddReviewModalOpen}
        onSubmitted={refetch}
      />

      <Modal
        showModal={isImageFullScreenModalOpen}
        setShowModal={setIsImageFullScreenModalOpen}
      >
        <div className="z-10 flex h-full w-full items-center justify-center bg-slate-100">
          <div className="h-[60vh] w-[90vw] md:h-[80vh] md:w-auto">
            <div className="flex items-center justify-end">
              <button onClick={() => setIsImageFullScreenModalOpen(false)}>
                <BiX className="text-4xl" />
              </button>
            </div>
            <div className="flex h-full w-full items-center justify-center">
              <Image
                height={100}
                width={100}
                src={generateProductImage(selectedImage)}
                className="object-fit h-full w-full"
                alt="Customer review photo"
              />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ReviewTab;
