import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ROUTES } from "@/Routes";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import { RingLink, SareePrice, ShowcaseSaree } from "./shared";
import { titleClass } from "./titleClass";

/**
 * "For the bride": one wedding saree filling half the screen, four more beside
 * it. The admin's "Wedding" occasion decides which sarees these are.
 */
const BridalEdit = ({
  sarees,
  text,
  href,
}: {
  sarees: ShowcaseSaree[];
  text?: string;
  href: string;
}) => {
  if (sarees.length < 3) return null;
  const [lead, ...others] = sarees;
  // Two or four, so the pairs stay even.
  const pairs = others.slice(0, others.length >= 4 ? 4 : 2);

  return (
    <section
      aria-labelledby="bridal-heading"
      className="grid bg-white lg:grid-cols-2"
    >
      <Link
        href={ROUTES.PRODUCTS.VIEW(lead.slug)}
        className="group relative block aspect-[4/5] overflow-hidden bg-[#f3dfe4] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white lg:aspect-auto lg:min-h-full"
      >
        <Image
          src={generateProductImage(lead.mainImageUrl)}
          alt=""
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.03]"
        />
        <span className="absolute inset-x-0 bottom-0 block bg-[linear-gradient(to_top,rgba(43,8,20,0.86),rgba(43,8,20,0.5)_55%,transparent)] px-5 pb-6 pt-28 text-white lg:px-10 lg:pb-10 xl:px-16">
          <span
            className={`${displayFont.className} mb-1 block max-w-[16em] text-2xl font-medium leading-tight lg:text-[clamp(28px,2.3vw,38px)]`}
          >
            {lead.name}
          </span>
          <SareePrice saree={lead} />
        </span>
      </Link>

      <div className="px-4 pb-10 pt-8 sm:px-6 lg:px-10 lg:py-12 xl:pl-14 xl:pr-16">
        <h2 id="bridal-heading" className={`${titleClass} text-[#5f0e27]`}>
          For the bride
        </h2>
        {text ? (
          <p className="m-0 mt-3 max-w-[34em] text-base leading-relaxed text-[#4a3d41] lg:text-lg">
            {text}
          </p>
        ) : null}
        <ul className="m-0 mt-6 grid list-none grid-cols-2 gap-x-3 gap-y-6 p-0 sm:gap-x-5 lg:mt-8 lg:gap-y-8">
          {pairs.map((saree) => (
            <li key={saree._id} className="m-0">
              <Link
                href={ROUTES.PRODUCTS.VIEW(saree.slug)}
                className="group block rounded-2xl text-[#5f0e27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a1538]"
              >
                <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-[#f3dfe4]">
                  <Image
                    src={generateProductImage(saree.mainImageUrl)}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 22vw, 50vw"
                    className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-105"
                  />
                </span>
                <span
                  className={`${displayFont.className} mb-1 mt-3 block text-[17px] font-medium leading-snug text-[#2b1016] lg:text-xl`}
                >
                  {saree.name}
                </span>
                <SareePrice saree={saree} />
              </Link>
            </li>
          ))}
        </ul>
        <RingLink href={href} className="mt-6 lg:mt-8">
          See wedding sarees
        </RingLink>
      </div>
    </section>
  );
};

export default BridalEdit;
