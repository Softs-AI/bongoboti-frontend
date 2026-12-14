"use client";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { discountPercentage } from "@/Components/utils/PriceCalculator";
import { SingleProductDetailsType } from "@/Types/productTypes";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import styles from "./SingleProductImageViewerThree.module.css";

interface Props {
  productDetails: SingleProductDetailsType;
}

const SingleProductImageViewerThree = ({ productDetails }: Props) => {
  const { price, discountPrice, mainImageUrl, images = [] } = productDetails;
  const [selectedImage, setSelectedImage] = useState<string>(
    mainImageUrl || images?.[0] || "",
  );
  const discount = discountPercentage(price, discountPrice);
  const savedAmount = Math.max((price || 0) - (discountPrice || 0), 0);

  const thumbnailImages = useMemo(
    () => Array.from(new Set([mainImageUrl, ...images].filter(Boolean))),
    [mainImageUrl, images],
  );

  useEffect(() => {
    setSelectedImage(mainImageUrl || images?.[0] || "");
  }, [images, mainImageUrl]);

  return (
    <div className="grid w-full grid-cols-12 gap-2 md:gap-0">
      <div className="relative col-span-10 flex aspect-square min-h-[280px] w-full items-center justify-center rounded-xl border-2 border-[#8a1538] bg-[#F4F4F4] sm:col-span-12 md:col-span-12 md:min-h-[300px] lg:min-h-[330px] xl:min-h-[400px] 2xl:min-h-[500px]">
        <div className="group relative h-full w-full overflow-hidden rounded-xl">
          <Image
            src={generateProductImage(selectedImage || mainImageUrl)}
            alt={productDetails?.name || "Product image"}
            fill
            priority
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 40vw, 33vw"
            className="object-contain p-3 transition-transform duration-300 ease-out group-hover:scale-110"
          />
        </div>
        <div className="absolute left-3 top-3 z-10">
          {discount > 0 ? (
            <div className="flex gap-2">
              <div className="relative overflow-hidden rounded-2xl border border-white/50 bg-gradient-to-r from-[#700c25] via-[#8a1538] to-[#c21641] px-3 py-2 text-white shadow-[0_12px_30px_rgba(138, 21, 56,0.35)] backdrop-blur-sm">
                <span className={styles.discountChipGlow} aria-hidden="true" />
                <div className="relative flex items-center gap-2">
                  {/*  <span className="rounded-full bg-white/20 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white/90">
                    Hot Deal
                  </span> */}
                  <p className="text-base font-semibold leading-none md:text-lg">
                    {discount}% OFF
                  </p>
                </div>
              </div>

              <div
                className={`${styles.discountChipFloat} inline-flex w-fit items-center gap-2 rounded-full border border-[#8a1538]/20 bg-white/90 px-3 py-1.5 shadow-[0_8px_24px_rgba(15,23,42,0.12)] backdrop-blur-sm`}
              >
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#700c25]">
                  Save
                </span>
                <span className="text-sm font-bold text-[#8a1538] md:text-base">
                  ৳{savedAmount}
                </span>
              </div>
            </div>
          ) : (
            ""
          )}
        </div>
      </div>
      <div className="col-span-2 flex flex-col gap-2 overflow-x-auto sm:col-span-12 md:col-span-12 md:mt-4 md:flex-row md:items-center md:gap-4">
        {thumbnailImages.map((image: string, index: number) => (
          <button
            type="button"
            key={`${image}-${index}`}
            onClick={() => setSelectedImage(image)}
            className="rounded-lg"
            aria-label={`View ${productDetails?.name} image ${index + 1}`}
          >
            <Image
              height={100}
              width={100}
              src={generateProductImage(image)}
              className="h-[60px] w-[60px] rounded-lg object-cover md:h-[60px] md:w-[60px] 2xl:h-[80px] 2xl:w-[80px]"
              alt={`${productDetails?.name} thumbnail ${index + 1}`}
              sizes="80px"
              style={{
                border: selectedImage === image ? "2px solid #8a1538" : "",
              }}
            />
          </button>
        ))}
      </div>
    </div>
  );
};

export default SingleProductImageViewerThree;
