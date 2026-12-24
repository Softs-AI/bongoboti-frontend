import ListingHeader from "@/Components/ProductsPage/ListingHeader";
import { LongArrow } from "@/Components/Shared/LowerNavbar/menuParts";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";

export interface CategoryTile {
  _id: string;
  name: string;
  imageUrl: string;
  href: string;
}

/**
 * Every category as a large photo with its name underneath. Four to a row, two
 * on a phone.
 */
const CategoriesList = ({ categories }: { categories: CategoryTile[] }) => (
  <div className="pb-12 md:pt-2 lg:pb-16">
    <ListingHeader
      title="Shop by category"
      total={categories.length}
      noun={["category", "categories"]}
      // From the end of the list: the first ones are right below.
      photos={[
        ...new Set(categories.map((c) => c.imageUrl).filter(Boolean)),
      ].slice(-5)}
    />

    {categories.length ? (
      <ul className="m-0 mt-4 grid list-none grid-cols-2 gap-x-3 gap-y-5 p-0 sm:gap-x-5 md:grid-cols-4 lg:mt-7 lg:gap-x-6 lg:gap-y-8">
        {categories.map((category, index) => (
          <li key={category._id} className="m-0">
            <Link
              href={category.href}
              className="menu-arrow-host group block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a1538]"
            >
              <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-[#f3dfe4]">
                {category.imageUrl ? (
                  <Image
                    src={generateProductImage(category.imageUrl)}
                    alt=""
                    fill
                    priority={index < 4}
                    sizes="(min-width: 768px) 25vw, 50vw"
                    className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-105"
                  />
                ) : null}
              </span>
              <span className="mt-3 flex items-center justify-between gap-2 text-[#5f0e27] lg:mt-4">
                <span
                  className={`${displayFont.className} text-xl font-medium leading-tight lg:text-[clamp(25px,2.1vw,36px)]`}
                >
                  {/* Every category here is a saree, so the word is left out. */}
                  {category.name.trim().replace(/\s+sarees?$/i, "")}
                  <span className="sr-only"> sarees</span>
                </span>
                <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#d9b26a] transition-colors duration-300 group-hover:border-[#5f0e27] group-hover:bg-[#5f0e27] group-hover:text-[#f3d9a4] sm:flex">
                  <LongArrow />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    ) : (
      <p className="m-0 mt-10 text-center text-base text-[#4a3d41]">
        Categories are unavailable right now. Please try again in a moment.
      </p>
    )}
  </div>
);

export default CategoriesList;
