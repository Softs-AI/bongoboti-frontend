import { LongArrow } from "@/Components/Shared/LowerNavbar/menuParts";
import { ProductCardProps } from "@/Components/ReusableComponents/ProductsListViewer/ProductCard";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { discountPercentage } from "@/Components/utils/PriceCalculator";
import { ROUTES } from "@/Routes";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import { PiHeartFill, PiHeartLight } from "react-icons/pi";

const taka = (amount: number) =>
  `৳${Math.round(amount).toLocaleString("en-US")}`;

/** One saree as a large portrait, its name and price underneath. */
const SareePortrait = ({
  product,
  finalPrice,
  isInWishlist = false,
  onWishlist,
}: ProductCardProps) => {
  const percentOff = discountPercentage(product.price, finalPrice);
  const canBuy = product.isAvailable || product.isPreOrder;

  return (
    <article className="group relative">
      <Link
        href={ROUTES.PRODUCTS.VIEW(product.slug)}
        className="menu-arrow-host block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a1538]"
      >
        <span className="relative block aspect-[4/5]">
          <span className="absolute inset-0 overflow-hidden rounded-2xl bg-[#f3dfe4]">
            <Image
              src={generateProductImage(product.mainImageUrl)}
              alt=""
              fill
              sizes="(min-width: 1024px) 23vw, 50vw"
              className="object-cover transition-transform duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.04]"
            />
          </span>
          {/* The photo's corner is cut away and the arrow sits in the gap. */}
          <span
            aria-hidden
            className="absolute -bottom-px -right-px hidden rounded-tl-[34px] bg-white pl-2.5 pt-2.5 lg:block"
          >
            <span className="absolute -top-5 right-px h-5 w-5 bg-[radial-gradient(circle_at_0_0,transparent_19.5px,#fff_20px)]" />
            <span className="absolute -left-5 bottom-px h-5 w-5 bg-[radial-gradient(circle_at_0_0,transparent_19.5px,#fff_20px)]" />
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#c9973f] text-[#5f0e27] transition-colors duration-500 group-hover:border-[#5f0e27] group-hover:bg-[#5f0e27] group-hover:text-[#f3d9a4]">
              <LongArrow />
            </span>
          </span>
        </span>
        <span className="mt-4 block lg:mt-5">
          <span className="block">
            <span
              className={`${displayFont.className} block text-[17px] font-medium leading-snug text-[#2b1016] [text-wrap:balance] lg:text-[clamp(19px,1.5vw,27px)]`}
            >
              {product.name}
            </span>
            <span className="mt-1.5 flex flex-wrap items-baseline gap-x-2.5 lg:mt-2.5">
              <span className="text-lg font-semibold text-[#8a1538] lg:text-xl">
                {taka(finalPrice)}
              </span>
              {canBuy && finalPrice < product.price ? (
                <>
                  <s className="text-sm text-[#7a666c]">
                    {taka(product.price)}
                  </s>
                  {percentOff > 0 ? (
                    <span className="text-sm font-medium text-[#8a1538]">
                      {percentOff}% off
                    </span>
                  ) : null}
                </>
              ) : null}
              {canBuy ? null : (
                <span className="text-sm text-[#7a666c]">Out of stock</span>
              )}
            </span>
          </span>
        </span>
      </Link>
      <button
        type="button"
        aria-label={
          isInWishlist
            ? `${product.name} is in your wishlist`
            : `Add ${product.name} to wishlist`
        }
        onClick={() => onWishlist(product)}
        className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[22px] text-[#8a1538] transition-colors duration-300 hover:bg-[#5f0e27] hover:text-[#f3d9a4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a1538] lg:right-4 lg:top-4"
      >
        {isInWishlist ? <PiHeartFill /> : <PiHeartLight />}
      </button>
    </article>
  );
};

export default SareePortrait;
