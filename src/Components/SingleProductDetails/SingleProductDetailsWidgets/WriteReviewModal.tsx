"use client";
import Modal from "@/Components/ReusableComponents/Modal/Modal";
import { BASE_URL } from "@/environment/environment";
import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { FiCamera, FiLoader, FiTrash2, FiX } from "react-icons/fi";
import { productSerif } from "../serifFont";

const initialFormData = {
  reviewerName: "",
  reviewerEmail: "",
  reviewMessage: "",
  rating: 5,
};

const RATING_WORDS = ["", "Poor", "Fair", "Good", "Very good", "Loved it!"];
const MAX_MESSAGE = 1000;
const MAX_PHOTO_MB = 5;

interface Props {
  productId: string;
  isAddReviewModalOpen: boolean;
  setIsAddReviewModalOpen: (open: boolean) => void;
  /** Called after a review is saved, e.g. to reload the list. */
  onSubmitted?: () => void | Promise<unknown>;
}

const fieldClass =
  "w-full rounded-xl border border-[#e6d2d7] bg-[#fcf7f8] px-3.5 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#8a1538] focus:bg-white focus:ring-2 focus:ring-[#8a1538]/20";

/** The "write a review" form: rating, name, email, message and a photo. */
const WriteReviewModal = ({
  productId,
  isAddReviewModalOpen,
  setIsAddReviewModalOpen,
  onSubmitted,
}: Props) => {
  const [image, setImage] = useState<File | null>(null);
  const [formData, setFormData] = useState(initialFormData);
  const [hoverRating, setHoverRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isAddReviewModalOpen) {
      setFormData(initialFormData);
      setImage(null);
      setHoverRating(0);
    }
  }, [isAddReviewModalOpen]);

  // Preview of the chosen photo, released when it changes.
  const preview = useMemo(() => (image ? URL.createObjectURL(image) : ""), [image]);
  useEffect(() => () => (preview ? URL.revokeObjectURL(preview) : undefined), [preview]);

  const close = () => setIsAddReviewModalOpen(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const choosePhoto = (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image");
      return;
    }
    if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
      toast.error(`Photo must be under ${MAX_PHOTO_MB} MB`);
      return;
    }
    setImage(file);
  };

  const handleUploadFilesOnAws = async (file: File) => {
    const payload = {
      folderName: "reviews",
      filename: file.name,
      extension: file.name.split(".").pop() || "png",
      contentType: file.type,
    };

    const res = await axios.post(`${BASE_URL}/image/upload-others`, payload);

    await fetch(res.data.signed_url, {
      method: "PUT",
      headers: {
        "Content-Type": file.type,
      },
      body: file,
    });

    return res.data?.key;
  };

  const handleReviewSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let imageUrl = "";

      if (image) {
        imageUrl = await handleUploadFilesOnAws(image);
      }

      await axios.post(`${BASE_URL}/review/add-new`, {
        ...formData,
        reviewImage: imageUrl,
        productId,
      });

      toast.success("Thank you! Your review has been submitted.");
      close();
      await onSubmitted?.();
    } catch (error) {
      toast.error("Couldn't submit your review. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const shownRating = hoverRating || formData.rating;

  return (
    <Modal showModal={isAddReviewModalOpen} setShowModal={setIsAddReviewModalOpen as any}>
      <div className="flex max-h-[92vh] w-[92vw] max-w-[480px] flex-col overflow-hidden rounded-[26px] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#f0dfe3] bg-gradient-to-br from-[#fcf3f5] to-white px-6 pb-4 pt-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9a1133]">
              Share your experience
            </p>
            <h2 className={`${productSerif.className} mt-1 text-2xl font-medium text-[#1f2a24]`}>
              Write a review
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Your review helps others choose the right saree.
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f4e3e7] text-[#6b1030] transition hover:bg-[#e9ccd3]"
          >
            <FiX />
          </button>
        </div>

        <form onSubmit={handleReviewSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {/* Rating */}
            <div className="rounded-2xl bg-[#f9eff1] px-4 py-4 text-center">
              <p className="text-xs font-semibold text-gray-600">How would you rate it?</p>
              <div
                className="mt-2 flex justify-center gap-1.5"
                role="radiogroup"
                aria-label="Rating"
                onMouseLeave={() => setHoverRating(0)}
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={formData.rating === star}
                    aria-label={`${star} star${star > 1 ? "s" : ""}`}
                    onMouseEnter={() => setHoverRating(star)}
                    onClick={() => setFormData({ ...formData, rating: star })}
                    className={`text-[34px] leading-none transition hover:scale-110 ${
                      star <= shownRating ? "text-amber-400" : "text-gray-300"
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-sm font-semibold text-[#6b1030]">{RATING_WORDS[shownRating]}</p>
            </div>

            {/* Name + email */}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-gray-700">
                  Your name <span className="text-rose-500">*</span>
                </span>
                <input
                  type="text"
                  name="reviewerName"
                  value={formData.reviewerName}
                  onChange={handleChange}
                  placeholder="e.g. Nusrat"
                  required
                  maxLength={60}
                  className={fieldClass}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-gray-700">
                  Email <span className="font-normal text-gray-400">(optional)</span>
                </span>
                <input
                  type="email"
                  name="reviewerEmail"
                  value={formData.reviewerEmail}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className={fieldClass}
                />
              </label>
            </div>

            {/* Message */}
            <label className="block">
              <span className="mb-1.5 flex items-end justify-between text-xs font-semibold text-gray-700">
                <span>
                  Your review <span className="text-rose-500">*</span>
                </span>
                <span className="font-normal tabular-nums text-gray-400">
                  {formData.reviewMessage.length}/{MAX_MESSAGE}
                </span>
              </span>
              <textarea
                name="reviewMessage"
                value={formData.reviewMessage}
                onChange={handleChange}
                placeholder="How was the fabric, fit and finish? Anything others should know…"
                required
                maxLength={MAX_MESSAGE}
                rows={4}
                className={`${fieldClass} resize-none`}
              />
            </label>

            {/* Photo */}
            <div>
              <span className="mb-1.5 block text-xs font-semibold text-gray-700">
                Add a photo <span className="font-normal text-gray-400">(optional)</span>
              </span>
              {image ? (
                <div className="flex items-center gap-3 rounded-2xl border border-[#e6d2d7] bg-[#fcf7f8] p-2.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={preview} alt="Your photo" className="h-16 w-16 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-800">{image.name}</p>
                    <p className="text-xs text-gray-500">{(image.size / 1024 / 1024).toFixed(1)} MB</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setImage(null)}
                    aria-label="Remove photo"
                    className="flex h-9 w-9 items-center justify-center rounded-full text-gray-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              ) : (
                <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-[#e1c4cb] bg-[#fcf7f8] px-4 py-4 transition hover:border-[#8a1538] hover:bg-[#fae9ed]">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#8a1538] shadow-sm">
                    <FiCamera className="h-5 w-5" />
                  </span>
                  <span className="text-sm">
                    <span className="block font-semibold text-gray-800">Upload a photo</span>
                    <span className="block text-xs text-gray-500">JPG or PNG, up to {MAX_PHOTO_MB} MB</span>
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      choosePhoto(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-[#f0dfe3] bg-white px-6 py-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#8a1538] py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#851833] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <FiLoader className="animate-spin" /> Submitting…
                </>
              ) : (
                "Submit review"
              )}
            </button>
            <p className="mt-2 text-center text-[11px] text-gray-400">
              Reviews are checked before they appear. Your email is never shown.
            </p>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default WriteReviewModal;
