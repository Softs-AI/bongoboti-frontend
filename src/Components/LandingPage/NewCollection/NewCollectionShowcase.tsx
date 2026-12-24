"use client";

import { markOnScreen } from "@/utils/onScreen";
import { LongArrow } from "@/Components/Shared/LowerNavbar/menuParts";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { useActiveOffers } from "@/hooks/useActiveOffers";
import { ROUTES } from "@/Routes";
import { displayFont } from "@/utils/displayFont";
import { getFlatOfferUnitDiscount } from "@/utils/offerPricing";
import Image from "next/image";
import Link from "next/link";
import {
  type CSSProperties,
  type MouseEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import styles from "./NewCollectionShowcase.module.css";

export interface NewCollectionItem {
  _id: string;
  slug: string;
  name: string;
  mainImageUrl: string;
  price: number;
  discountPrice: number;
  productCategory?: string;
}

interface Props {
  items?: NewCollectionItem[];
}

/** Matches Tailwind's `lg`, where the row turns from a swipe into pleats. */
const PLEATS = "(min-width: 1024px)";

/** How long the mouse rests on a fold before it opens, so that sweeping across
 * the row does not open every one of them. */
const HOVER_MS = 70;

const TITLE = "New from the loom";

const taka = (n: number) => `৳${Math.round(n).toLocaleString("en-US")}`;

/**
 * The newest sarees, under the hero.
 *
 * On a computer they hang like the pleats of a drape: pointing at a fold (or
 * tabbing to it) opens it to the full picture with its name and price, and a
 * click goes to the saree. On a touch screen that wide the first tap opens the
 * fold. Below `lg` they are large cards to swipe through.
 *
 * The sarees are the newest products flagged "New Arrival" in the admin panel,
 * so the section stays current without anyone editing the page.
 */
const NewCollectionShowcase = ({ items }: Props) => {
  const list = (items ?? []).filter((item) => item?.slug && item?.mainImageUrl);
  const { flatDiscount } = useActiveOffers();
  /** The price with the running offer, as on the product cards. */
  const offerPrice = (price: number) =>
    price - getFlatOfferUnitDiscount(price, flatDiscount);
  const [open, setOpen] = useState(1);
  const headerRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef<number | undefined>(undefined);
  /** Gathered up, until the section is scrolled into view for the first time. */
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    const header = headerRef.current;
    if (
      !header ||
      header.getBoundingClientRect().top < window.innerHeight ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    setWaiting(true);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setWaiting(false);
      },
      { rootMargin: "0px 0px -22% 0px" },
    );
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => window.clearTimeout(hoverRef.current), []);

  if (list.length < 3) return null;

  const openFirst = (e: MouseEvent, index: number) => {
    if (index === open || !window.matchMedia(PLEATS).matches) return;
    e.preventDefault();
    setOpen(index);
  };

  return (
    <section
      ref={markOnScreen}
      aria-labelledby="new-collection-heading"
      className={`${styles.section} ${
        waiting ? styles.waiting : ""
      } py-8 lg:px-10 lg:py-12 xl:px-16`}
    >
      <div
        ref={headerRef}
        className="flex items-center gap-4 px-4 sm:gap-6 sm:px-6 lg:gap-8 lg:px-0"
      >
        <h2
          id="new-collection-heading"
          className={`${displayFont.className} m-0 shrink-0 text-[clamp(25px,7.6vw,36px)] font-medium leading-[1.15] tracking-[-0.01em] text-[#5f0e27] md:text-[42px] lg:text-[clamp(44px,3.7vw,60px)]`}
        >
          {TITLE.split(" ").map((word, i) => (
            <span key={word}>
              {i ? " " : ""}
              <span
                className={styles.word}
                style={{ "--i": i } as CSSProperties}
              >
                {word}
              </span>
            </span>
          ))}
        </h2>
        <span
          aria-hidden
          className={`${styles.thread} mt-1.5 block min-w-0 flex-1`}
        />
        <Link
          href={ROUTES.PRODUCTS.HOME}
          className={`${displayFont.className} group inline-flex min-h-[44px] shrink-0 items-center gap-3 text-lg font-medium text-[#5f0e27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a1538] lg:gap-4 lg:text-[22px]`}
        >
          <span className="sr-only sm:not-sr-only">Shop all sarees</span>
          <span className="menu-arrow-host flex h-11 w-11 items-center justify-center rounded-full border border-[#c9973f] transition-colors duration-300 group-hover:border-[#5f0e27] group-hover:bg-[#5f0e27] group-hover:text-[#f3d9a4] lg:h-12 lg:w-12">
            <LongArrow />
          </span>
        </Link>
      </div>

      <ul
        className={`${styles.row} m-0 mt-5 flex snap-x snap-mandatory scroll-px-4 list-none gap-3 overflow-x-auto px-4 [scrollbar-width:none] sm:scroll-px-6 sm:gap-4 sm:px-6 lg:mt-8 lg:snap-none lg:gap-0 lg:overflow-hidden lg:rounded-2xl lg:px-0 [&::-webkit-scrollbar]:hidden`}
        style={{ "--count": list.length } as CSSProperties}
      >
        {list.map((item, index) => (
          <li
            key={item._id}
            data-open={index === open}
            style={
              { "--i": index, "--after": index > open ? 1 : 0 } as CSSProperties
            }
            className={`${styles.pleat} relative m-0 aspect-saree w-[78vw] max-w-[340px] shrink-0 snap-start overflow-hidden rounded-2xl bg-[#f3dfe4] lg:absolute lg:inset-y-0 lg:left-0 lg:aspect-auto lg:max-w-none lg:rounded-none`}
          >
            <Link
              href={ROUTES.PRODUCTS.VIEW(item.slug)}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                window.clearTimeout(hoverRef.current);
                hoverRef.current = window.setTimeout(
                  () => setOpen(index),
                  HOVER_MS,
                );
              }}
              onPointerLeave={() => window.clearTimeout(hoverRef.current)}
              onFocus={(e) => {
                if (e.currentTarget.matches(":focus-visible")) setOpen(index);
              }}
              onClick={(e) => openFirst(e, index)}
              className="absolute inset-0 block overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
            >
              <span className={`${styles.sheet} absolute inset-0 block`}>
                <Image
                  src={generateProductImage(item.mainImageUrl)}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 544px, 340px"
                  className={`${styles.picture} object-cover`}
                  draggable={false}
                />
                <span
                  className={`${styles.caption} absolute inset-x-0 bottom-0 block bg-[linear-gradient(to_top,rgba(43,8,20,0.88),rgba(43,8,20,0.55)_55%,transparent)] px-5 pb-5 pt-24 text-white lg:px-8 lg:pb-8`}
                >
                  <span
                    className={`${displayFont.className} ${styles.line} block text-2xl font-medium leading-tight [text-wrap:balance] lg:text-[34px]`}
                    style={{ "--step": 0 } as CSSProperties}
                  >
                    {item.name}
                  </span>
                  <span
                    aria-hidden
                    className={`${styles.hem} mt-3 w-40 lg:mt-4 lg:w-64`}
                    style={{ "--step": 1 } as CSSProperties}
                  />
                  <span
                    className={`${styles.line} mt-3 block text-base lg:mt-4 lg:text-lg`}
                    style={{ "--step": 2 } as CSSProperties}
                  >
                    <span className="font-semibold text-[#f3d9a4]">
                      {taka(offerPrice(item.discountPrice))}
                    </span>
                    {offerPrice(item.discountPrice) < item.price ? (
                      <s className="ml-3 text-white/80">{taka(item.price)}</s>
                    ) : null}
                  </span>
                </span>
              </span>
              <span aria-hidden className={styles.fold} />
              {index ? (
                <span
                  aria-hidden
                  className="absolute inset-y-0 left-0 hidden w-px bg-[#d9b26a] lg:block"
                />
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default NewCollectionShowcase;
