"use client";
import ProductsListViewer from "@/Components/ReusableComponents/ProductsListViewer/ProductsListViewer";
import TaxonomyHeading from "@/Components/TaxonomyLinks/TaxonomyHeading";
import type { SingleProductOfList } from "@/Types/productTypes";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PiCaretLeft, PiCaretRight } from "react-icons/pi";

interface Props {
  title: string;
  products: SingleProductOfList[];
  accessToken: string;
  /** "row" scrolls sideways; "band" does so on a blush band from edge to edge;
   * "grid" lays them all out. */
  look?: "row" | "band" | "grid";
  link?: { label: string; href: string };
}

/** One section of other sarees on the product page. */
const ProductRail = ({
  title,
  products,
  accessToken,
  look = "row",
  link,
}: Props) => {
  const listRef = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });
  const isGrid = look === "grid";

  const rail = () =>
    listRef.current?.querySelector<HTMLElement>("[data-rail]") ?? null;

  useEffect(() => {
    const el = rail();
    if (!el) return;
    const measure = () =>
      setEdge({
        start: el.scrollLeft < 8,
        end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8,
      });
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, [products]);

  if (!products.length) return null;

  const move = (direction: 1 | -1) => {
    const el = rail();
    el?.scrollBy({
      left: direction * el.clientWidth * 0.8,
      behavior: "smooth",
    });
  };

  return (
    <section
      aria-label={title}
      className={
        look === "band"
          ? "-mx-4 mt-14 bg-[#f8e9ed] px-4 py-10 sm:-mx-6 sm:px-6 lg:-mx-10 lg:mt-24 lg:px-10 lg:py-16 xl:-mx-16 xl:px-16"
          : "mt-14 lg:mt-24"
      }
    >
      <div className="mb-5 flex items-center gap-5 lg:mb-8 lg:gap-8">
        <div className="min-w-0 flex-1">
          <TaxonomyHeading>{title}</TaxonomyHeading>
        </div>
        {!isGrid && !(edge.start && edge.end) ? (
          <div className="flex shrink-0 gap-2 max-md:hidden">
            <button
              type="button"
              aria-label={`Previous: ${title}`}
              disabled={edge.start}
              onClick={() => move(-1)}
              className={arrow}
            >
              <PiCaretLeft />
            </button>
            <button
              type="button"
              aria-label={`Next: ${title}`}
              disabled={edge.end}
              onClick={() => move(1)}
              className={arrow}
            >
              <PiCaretRight />
            </button>
          </div>
        ) : null}
      </div>
      <div ref={listRef}>
        <ProductsListViewer
          productList={products}
          loading={false}
          accessToken={accessToken}
          row={!isGrid}
          xxl={5}
          xl={5}
          lg={4}
          md={3}
          sm={2}
        />
      </div>
      {link ? (
        <div className="mt-8 flex justify-center lg:mt-10">
          <Link href={link.href} className="more-link">
            {link.label}
          </Link>
        </div>
      ) : null}
    </section>
  );
};

export default ProductRail;

const arrow =
  "flex h-11 w-11 items-center justify-center rounded-full border border-solid border-[#d9b26a] bg-white text-xl text-[#7a1232] transition-colors hover:border-[#5f0e27] hover:bg-[#5f0e27] hover:text-[#f3d9a4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a1538] disabled:pointer-events-none disabled:opacity-40";
