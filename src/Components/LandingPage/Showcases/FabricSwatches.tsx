import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import styles from "./FabricSwatches.module.css";
import SectionHeader from "./SectionHeader";

export interface FabricSwatch {
  _id: string;
  name: string;
  brief?: string;
  /** The page listing this value's sarees. */
  href: string;
  photo: string;
}

/**
 * Where ten fabrics sit on a computer: one large, two tall, seven small, in
 * five columns and three rows. Any other number makes a plain grid.
 */
const PLACES = [
  "lg:col-span-2 lg:col-start-1 lg:row-span-2 lg:row-start-1",
  "lg:col-start-3 lg:row-start-1",
  "lg:col-start-4 lg:row-start-1",
  "lg:col-start-3 lg:row-start-2",
  "lg:col-start-1 lg:row-start-3",
  "lg:col-start-5 lg:row-span-2 lg:row-start-1",
  "lg:col-start-2 lg:row-start-3",
  "lg:col-start-4 lg:row-span-2 lg:row-start-2",
  "lg:col-start-3 lg:row-start-3",
  "lg:col-start-5 lg:row-start-3",
];
const TALL = [5, 7];

/**
 * "Know your fabric": a wall of women wearing each fabric, with its name and
 * what it is like to wear.
 */
const FabricSwatches = ({
  title,
  fabrics,
}: {
  title: string;
  fabrics: FabricSwatch[];
}) => {
  if (fabrics.length < 3) return null;
  const wall = fabrics.length === PLACES.length;

  return (
    <section
      aria-labelledby="fabric-heading"
      className="px-4 py-10 sm:px-6 lg:px-10 lg:py-14 xl:px-16"
    >
      <SectionHeader id="fabric-heading" title={title} />
      <ul className="m-0 mt-5 grid list-none grid-cols-2 gap-2 p-0 sm:gap-3 lg:mt-8 lg:grid-cols-5">
        {fabrics.map((fabric, index) => {
          const first = index === 0;
          // On a phone the first is large, and the last wide if left alone.
          const alone =
            index === fabrics.length - 1 && fabrics.length % 2 === 0;
          const large = wall && first;
          const roomy = large || (wall && TALL.includes(index));
          return (
            <li
              key={fabric._id}
              className={`m-0 ${
                first || alone ? "col-span-2 lg:col-span-1" : ""
              } ${wall ? PLACES[index] : ""}`}
            >
              <Link
                href={fabric.href}
                className={`${styles.tile} relative block overflow-hidden rounded-2xl bg-[#4d0a1f] text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a1538] ${
                  alone ? "aspect-[5/4]" : "aspect-[4/5]"
                } ${roomy ? "lg:aspect-auto lg:h-full" : "lg:aspect-[4/5]"}`}
              >
                <Image
                  src={generateProductImage(fabric.photo)}
                  alt=""
                  fill
                  sizes={
                    large
                      ? "(min-width: 1024px) 38vw, 100vw"
                      : roomy
                        ? "(min-width: 1024px) 38vw, 50vw"
                        : "(min-width: 1024px) 19vw, 50vw"
                  }
                  className={`${styles.photo} object-cover`}
                />
                <span
                  className={`${styles.shade} absolute inset-x-0 bottom-0 block px-3.5 pb-4 pt-14 ${
                    large ? "lg:px-8 lg:pb-8 lg:pt-28" : "lg:px-5 lg:pb-5"
                  }`}
                >
                  <span
                    className={`${displayFont.className} block font-medium leading-tight ${
                      first ? "text-[32px]" : "text-[22px]"
                    } ${
                      large
                        ? "lg:text-[clamp(38px,3.2vw,54px)]"
                        : "lg:text-[clamp(24px,1.9vw,32px)]"
                    }`}
                  >
                    {fabric.name}
                  </span>
                  <span
                    aria-hidden
                    className={`${styles.thread} mt-2 block h-[2px] max-w-[220px] bg-[linear-gradient(to_right,#d9b26a,#f3d9a4)]`}
                  />
                  {fabric.brief ? (
                    <span
                      className={`block ${roomy ? "" : styles.quiet} ${first || alone ? "" : "max-lg:sr-only"}`}
                    >
                      <span
                        className={`block pt-2 leading-snug text-[#f8ecef] ${
                          first ? "text-base" : "text-[15px] lg:text-base"
                        } ${large ? "lg:pt-3 lg:text-lg" : ""}`}
                      >
                        {fabric.brief}
                      </span>
                    </span>
                  ) : null}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default FabricSwatches;
