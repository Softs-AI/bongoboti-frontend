"use client";

import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { useActiveOffers } from "@/hooks/useActiveOffers";
import { ROUTES } from "@/Routes";
import { displayFont } from "@/utils/displayFont";
import { getFlatOfferUnitDiscount } from "@/utils/offerPricing";
import Image from "next/image";
import Link from "next/link";
import styles from "./BestSellersCarousel.module.css";

export interface BestSellerItem {
  _id: string;
  slug: string;
  name: string;
  mainImageUrl: string;
  price: number;
  discountPrice: number;
  productCategory?: string;
  brand?: string;
  isAvailable?: boolean;
}

interface Props {
  items?: BestSellerItem[];
}

const taka = (n: number) => `৳${Math.round(n).toLocaleString("en-US")}`;

/**
 * "Bestselling sarees": a wall of photographs across the whole page, the first
 * saree at twice the size of the rest.
 *
 * Every tile is 4:5, the shape the product photos are taken in, so none of them
 * is cropped. The wall holds one large and six small sarees on a computer, and
 * one and four below `lg`; with too few sarees it drops to four small ones, or
 * two, rather than leave a hole.
 *
 * Products flagged "Best Seller" in the admin panel come first; the server tops
 * the list up with other sarees when fewer than a full row are flagged (see
 * `getBestSellers` in `app/page.tsx`).
 */
const BestSellersCarousel = ({ items }: Props) => {
  const { flatDiscount } = useActiveOffers();
  const all = (items ?? []).filter((item) => item?.slug && item?.mainImageUrl);
  if (all.length < 3) return null;

  const small = all.length >= 7 ? 6 : all.length >= 5 ? 4 : 2;
  const list = all.slice(0, small + 1);
  const columns = {
    6: "md:grid-cols-4 lg:grid-cols-5",
    4: "md:grid-cols-4",
    2: "md:grid-cols-3",
  }[small];

  return (
    <section
      aria-labelledby="bestsellers-heading"
      className="pb-7 pt-4 sm:pb-9 lg:pb-11 lg:pt-6"
    >
      <div className="flex items-center gap-4 sm:gap-7 lg:gap-10">
        <span
          aria-hidden
          className="mt-1.5 h-[2px] flex-1 bg-[linear-gradient(to_right,#f3d9a4,#c9973f)]"
        />
        <h2
          id="bestsellers-heading"
          className={`${displayFont.className} m-0 text-center text-[clamp(25px,7.6vw,36px)] font-medium leading-[1.15] tracking-[-0.01em] text-[#5f0e27] md:text-[42px] lg:text-[clamp(44px,3.7vw,60px)]`}
        >
          Best Selling sarees
        </h2>
        <span
          aria-hidden
          className="mt-1.5 h-[2px] flex-1 bg-[linear-gradient(to_left,#f3d9a4,#c9973f)]"
        />
      </div>

      <ul
        className={`m-0 mt-5 grid list-none grid-cols-2 gap-[3px] lg:mt-7 lg:gap-1 ${columns}`}
      >
        {list.map((item, index) => {
          const large = index === 0;
          // The price with the running offer, as on the product cards.
          const price =
            item.discountPrice -
            getFlatOfferUnitDiscount(item.discountPrice, flatDiscount);
          return (
            <li
              key={item._id}
              className={`m-0 ${large ? "col-span-2 row-span-2" : ""} ${
                index > 4 ? "hidden lg:block" : ""
              }`}
            >
              <Link
                href={ROUTES.PRODUCTS.VIEW(item.slug)}
                className={`${styles.tile} relative block aspect-[4/5] h-full w-full overflow-hidden bg-[#f3dfe4] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white`}
              >
                <Image
                  src={generateProductImage(item.mainImageUrl)}
                  alt=""
                  fill
                  sizes={
                    large
                      ? "(min-width: 1024px) 40vw, (min-width: 768px) 50vw, 100vw"
                      : "(min-width: 1024px) 20vw, (min-width: 768px) 25vw, 50vw"
                  }
                  className={`${styles.photo} object-cover`}
                />
                <span
                  className={`absolute inset-x-0 bottom-0 block bg-[linear-gradient(to_top,rgba(43,8,20,0.86),rgba(43,8,20,0.5)_55%,transparent)] text-white ${
                    large
                      ? "px-5 pb-6 pt-28 lg:px-10 lg:pb-10 xl:px-16"
                      : "px-3.5 pb-3.5 pt-12 lg:px-5 lg:pb-4"
                  }`}
                >
                  <span
                    className={`${displayFont.className} block font-medium leading-tight [text-wrap:balance] ${
                      large
                        ? "text-[28px] lg:text-[clamp(32px,2.7vw,46px)]"
                        : "text-base lg:text-[clamp(17px,1.35vw,23px)]"
                    }`}
                  >
                    {item.name}
                  </span>
                  <span
                    aria-hidden
                    className={`${styles.thread} block ${
                      large
                        ? "my-3 w-40 lg:my-4 lg:w-56"
                        : "my-1.5 w-16 lg:w-24"
                    }`}
                  />
                  <span
                    className={`block ${
                      large ? "text-lg lg:text-xl" : "text-sm lg:text-base"
                    }`}
                  >
                    <span className="font-semibold text-[#f3d9a4]">
                      {taka(price)}
                    </span>
                    {item.isAvailable === false ? (
                      <span className="ml-2.5">Sold out</span>
                    ) : price < item.price ? (
                      <s className="ml-2.5 text-white/80">{taka(item.price)}</s>
                    ) : null}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default BestSellersCarousel;
