"use client";
import React from "react";
import "react-inner-image-zoom/lib/InnerImageZoom/styles.css";
import InnerImageZoom from "react-inner-image-zoom";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";

const ImageViewerWithHoverZoom = ({ imageUrl, altText }) => {
  return (
    <InnerImageZoom
      src={generateProductImage(imageUrl)}
      zoomSrc={generateProductImage(imageUrl)}
      zoomType="hover"
      hideHint
      zoomScale={1.25}
      /* height={100}
      width={450}
      className="innerImageZoom" */
      className="rounded-xl"
      alt={altText}
    />
  );
};

export default ImageViewerWithHoverZoom;
