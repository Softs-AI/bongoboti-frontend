import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ROUTES } from "@/Routes";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import SectionHeader from "./SectionHeader";
import { SareePrice, ShowcaseSaree } from "./shared";

/**
 * How much closer to draw a photo, and from which point, so that every bride
 * in the row is about the same size with her face at the same height. A photo
 * that is not listed is shown whole.
 */
const FRAMING: Record<string, { scale: number; origin: string }> = {
  "red-bridal-banarasi-saree-with-silver-zari": {
    scale: 1.7,
    origin: "48% 0%",
  },
  "peach-gold-katan-saree-with-red-border": { scale: 1.3, origin: "55% 100%" },
  "red-orange-kanjivaram-style-silk-saree": { scale: 1.25, origin: "52% 100%" },
};

/**
 * One featured value, e.g. "For the bride": four tall portraits in one even
 * row. The admin decides which sarees these are.
 */
const BridalEdit = ({
  title,
  linkLabel,
  sarees,
  text,
  href,
}: {
  title: string;
  linkLabel: string;
  sarees: ShowcaseSaree[];
  text?: string;
  href: string;
}) => {
  if (sarees.length < 4) return null;

  return (
    <section
      aria-labelledby="bridal-heading"
      className="bg-white px-4 pb-8 pt-2 sm:px-6 lg:px-10 lg:pb-12 lg:pt-0 xl:px-16"
    >
      <SectionHeader
        id="bridal-heading"
        title={title}
        text={text}
        link={{ href, label: linkLabel, short: true }}
      />

      <ul className="m-0 mt-5 grid list-none grid-cols-2 gap-x-3 gap-y-7 p-0 sm:gap-x-5 lg:mt-8 lg:grid-cols-4 lg:gap-x-6 xl:gap-x-8">
        {sarees.slice(0, 4).map((saree) => {
          const framing = FRAMING[saree.slug];
          const scale = framing?.scale ?? 1;
          return (
            <li key={saree._id} className="m-0">
              <Link
                href={ROUTES.PRODUCTS.VIEW(saree.slug)}
                className="group block rounded-2xl text-[#8a1538] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a1538]"
              >
                <span className="relative block aspect-[2/3] overflow-hidden rounded-2xl bg-[#f3dfe4]">
                  <span className="absolute inset-0 transition-transform duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.04]">
                    <Image
                      src={generateProductImage(saree.mainImageUrl)}
                      alt=""
                      fill
                      sizes={`(min-width: 1024px) ${Math.round(
                        23 * scale,
                      )}vw, ${Math.round(48 * scale)}vw`}
                      style={
                        framing && {
                          transform: `scale(${scale})`,
                          transformOrigin: framing.origin,
                        }
                      }
                      className="object-cover"
                    />
                  </span>
                </span>
                <span
                  className={`${displayFont.className} mb-1 mt-3 block text-[17px] font-medium leading-snug text-[#2b1016] [text-wrap:balance] lg:mt-4 lg:text-[clamp(19px,1.5vw,27px)]`}
                >
                  {saree.name}
                </span>
                <SareePrice saree={saree} />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default BridalEdit;
