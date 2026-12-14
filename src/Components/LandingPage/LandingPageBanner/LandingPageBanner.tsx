"use client";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { SingleBanner } from "@/services/bannerServices";
import dynamic from "next/dynamic";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import "react-responsive-carousel/lib/styles/carousel.min.css";

const Carousel = dynamic(
  () => import("react-responsive-carousel").then((mod: any) => mod.Carousel),
  { ssr: false },
) as unknown as React.ComponentType<any>;

interface Props {
  banners?: SingleBanner[];
}
const LandingPageBanner = ({ banners }: Props) => {
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const firstBanner = banners?.[0];

  // Render the first hero image immediately for better LCP.
  // After hydration, swap to the carousel (same visuals/size).
  if (!hasMounted && firstBanner) {
    return (
      <div className="mb-4 mt-0">
        <div className="relative h-[25vh] w-full md:h-[30vh] lg:h-[70vh]">
          <Image
            fill
            src={generateProductImage(firstBanner.imageUrl)}
            alt="Carousel Image"
            className="object-fit"
            priority
            fetchPriority="high"
            loading="eager"
            sizes="(max-width: 768px) 100vw, 100vw"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="mb-4 mt-0">
      {banners?.length && firstBanner ? (
        <Carousel
          autoPlay={true}
          showThumbs={false}
          showStatus={false}
          infiniteLoop={true}
          interval={4000}
          transitionTime={2000}
        >
          {banners.map((banner: SingleBanner) => (
            <div
              key={banner._id}
              className="relative h-[25vh] w-full md:h-[30vh] lg:h-[70vh]"
              aria-hidden={false}
            >
              <Image
                fill
                src={generateProductImage(banner.imageUrl)}
                alt="Carousel Image"
                className="object-fit"
                loading="lazy"
                fetchPriority="auto"
                sizes="(max-width: 768px) 100vw, 100vw"
              />
            </div>
          ))}
        </Carousel>
      ) : (
        ""
      )}
    </div>
  );
};

export default LandingPageBanner;
