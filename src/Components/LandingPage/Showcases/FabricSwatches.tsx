import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import styles from "./FabricSwatches.module.css";
import { titleClass } from "./titleClass";

export interface FabricSwatch {
  _id: string;
  name: string;
  brief?: string;
  href: string;
  photo: string;
}

/**
 * Each value as a close-up of the cloth. Pointing at one
 * steps back from the cloth to the whole saree it belongs to.
 */
const FabricSwatches = ({
  title,
  fabrics,
}: {
  title: string;
  fabrics: FabricSwatch[];
}) => {
  if (fabrics.length < 3) return null;
  return (
    <section
      aria-label={title}
      className="px-4 py-10 sm:px-6 lg:px-10 lg:py-16 xl:px-16"
    >
      <h2 className={`${titleClass} text-[#5f0e27]`}>
        {title}
      </h2>
      <ul className="m-0 mt-6 grid list-none grid-cols-2 gap-x-3 gap-y-6 p-0 sm:gap-x-5 md:grid-cols-3 lg:mt-8 lg:grid-cols-5 lg:gap-y-9">
        {fabrics.map((fabric) => (
          <li key={fabric._id} className="m-0">
            <Link
              href={fabric.href}
              className={`${styles.swatch} block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a1538]`}
            >
              <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-[#f3dfe4]">
                <Image
                  src={generateProductImage(fabric.photo)}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className={`${styles.cloth} object-cover`}
                  style={
                    { "--focus": "50% 85%" } as CSSProperties
                  }
                />
              </span>
              <span
                className={`${displayFont.className} mt-3 block text-xl font-medium leading-tight text-[#5f0e27] lg:text-[26px]`}
              >
                {fabric.name}
              </span>
              {fabric.brief ? (
                <span className="mt-1.5 block text-[15px] leading-snug text-[#4a3d41] lg:text-base">
                  {fabric.brief}
                </span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default FabricSwatches;
