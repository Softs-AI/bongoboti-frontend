"use client";
import ImageViewerWithHoverZoom from "@/Components/ReusableComponents/ImageViewerWithHoverZoom/ImageViewerWithHoverZoom";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { discountPercentage } from "@/Components/utils/PriceCalculator";
import { SingleProductDetailsType } from "@/Types/productTypes";
import Image from "next/image";
import { useEffect, useState } from "react";

interface Props {
  productDetails: SingleProductDetailsType;
}

const SingleProductImageViewer = ({ productDetails }: Props) => {
  const [selectedImage, setSelectedImage] = useState<string>("");
  const { price, discountPrice, mainImageUrl, images, video } = productDetails;

  useEffect(() => {
    setSelectedImage(mainImageUrl);
  }, [mainImageUrl]);

  return (
    <div className="grid w-full grid-cols-12 gap-2 md:gap-0">
      <div
        className="relative col-span-10 flex  w-full  items-center justify-center rounded-xl border-2 border-[#8a1538]
        bg-[#F4F4F4]
        
        sm:col-span-12 
        md:col-span-12 

        md:h-[300px] 

        lg:h-[330px] 

        xl:h-[400px] 

        2xl:h-[500px] 
        "
      >
        <ImageViewerWithHoverZoom
          imageUrl={
            selectedImage ||
            "/images/logo-emblem.png"
          }
          altText={productDetails?.name}
        />
        <div className="absolute right-0 top-0">
          {discountPercentage(price, discountPrice) > 0 ? (
            <p className="rounded-bl-lg rounded-tr-lg bg-primary px-2 py-2  text-lg font-semibold text-white">
              {discountPercentage(price, discountPrice)}
              %
              <br />
              OFF
            </p>
          ) : (
            ""
          )}
        </div>
      </div>
      <div className="col-span-2 flex flex-col gap-2 overflow-x-auto  sm:col-span-12 md:col-span-12 md:mt-4 md:flex-row md:items-center md:gap-4">
        {[mainImageUrl, ...images].map((image: string) => (
          <Image
            height={100}
            width={100}
            key={image}
            onClick={() => setSelectedImage(image)}
            src={generateProductImage(image)}
            className="h-[60px] w-[60px] rounded-lg md:h-[60px] md:w-[60px] 2xl:h-[80px] 2xl:w-[80px]"
            alt={productDetails?.name}
            style={{
              border: selectedImage === image ? "2px solid #8a1538" : "",
            }}
          />
        ))}
      </div>
      {/* {video ? (
        <div className="hidden md:block">
          <iframe
            width="300"
            height="200"
            src={video?.replace("/watch", "/embed")}
            title="YouTube video player"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          ></iframe>
        </div>
      ) : (
        ""
      )} */}
    </div>
  );
};

export default SingleProductImageViewer;
