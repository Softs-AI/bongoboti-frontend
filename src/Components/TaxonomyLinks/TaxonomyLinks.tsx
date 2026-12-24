import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { getCategoriesServer } from "@/services/serverQueries";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import TaxonomyHeading from "./TaxonomyHeading";

/**
 * Server-rendered internal links under a brand / category / main-category
 * listing ("Shop Anua by category", "Top brands for serums", ...). Plain
 * anchors in the initial HTML, so crawlers follow them without running JS.
 *
 * A group of categories shows their photos; any other group is plain links.
 */

export interface LinkGroup {
  title: string;
  links: { href: string; label: string; count?: number }[];
}

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a1538]";

const PhotoLinks = ({
  links,
  photos,
}: {
  links: LinkGroup["links"];
  photos: Map<string, string>;
}) => (
  // Slides sideways on a phone; one even row of up to seven on a computer.
  <ul
    className={`mx-[-16px] mb-0 mt-5 flex snap-x scroll-px-4 list-none gap-3 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-x-5 sm:gap-y-7 sm:overflow-visible sm:p-0 lg:mt-7 [&::-webkit-scrollbar]:hidden ${
      // Eight fit one row on a wide screen, rather than leaving one alone.
      links.length === 8 ? "xl:grid-cols-8" : "lg:grid-cols-7"
    }`}
  >
    {links.map((link) => {
      const photo = photos.get(link.href);
      return (
        <li
          key={link.href}
          className="m-0 w-[38vw] max-w-[180px] shrink-0 snap-start sm:w-auto sm:max-w-none"
        >
          <Link href={link.href} className={`group block rounded-2xl ${FOCUS}`}>
            <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-[#f3dfe4]">
              {photo ? (
                <Image
                  src={generateProductImage(photo)}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 14vw, (min-width: 640px) 24vw, 180px"
                  className="object-cover object-[50%_20%] transition-transform duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.04]"
                />
              ) : null}
            </span>
            <span
              className={`${displayFont.className} mt-3 block text-[18px] font-medium leading-snug text-[#2b1016] transition-colors group-hover:text-[#8a1538] lg:text-[clamp(18px,1.25vw,22px)]`}
            >
              {link.label}
            </span>
            {link.count ? (
              <span className="mt-0.5 block text-[15px] text-[#6d5a60]">
                {link.count} {link.count === 1 ? "product" : "products"}
              </span>
            ) : null}
          </Link>
        </li>
      );
    })}
  </ul>
);

const PlainLinks = ({ links }: { links: LinkGroup["links"] }) => (
  <ul className="m-0 mt-4 flex list-none flex-wrap gap-2.5 p-0 lg:mt-5 lg:gap-3">
    {links.map((link) => (
      <li key={link.href} className="m-0">
        <Link
          href={link.href}
          className={`group inline-flex min-h-[46px] items-center gap-2.5 rounded-full border border-solid border-[#dcbf8a] bg-white px-5 text-base font-medium text-[#5f0e27] transition-colors duration-300 hover:border-[#5f0e27] hover:bg-[#5f0e27] hover:text-[#f3d9a4] ${FOCUS}`}
        >
          {link.label}
          {link.count ? (
            <span className="text-[15px] font-normal text-[#80606a] transition-colors group-hover:text-[#f3e3e7]">
              {link.count}
              <span className="sr-only"> products</span>
            </span>
          ) : null}
        </Link>
      </li>
    ))}
  </ul>
);

const TaxonomyLinks = async ({ groups }: { groups: LinkGroup[] }) => {
  const visible = groups.filter((group) => group.links.length);
  if (!visible.length) return null;

  const photos = new Map(
    (await getCategoriesServer())
      .filter((category) => category.imageUrl)
      .map((category) => [`/category/${category.slug}`, category.imageUrl]),
  );
  const isPhotoGroup = (group: LinkGroup) =>
    group.links.every((link) => photos.has(link.href));
  const withPhotos = visible.filter(isPhotoGroup);
  const plain = visible.filter((group) => !isPhotoGroup(group));

  return (
    <nav
      aria-label="Related pages"
      className="mt-10 flex flex-col gap-10 lg:mt-16 lg:gap-14"
    >
      {withPhotos.map((group) => (
        <section key={group.title}>
          <TaxonomyHeading>{group.title}</TaxonomyHeading>
          <PhotoLinks links={group.links} photos={photos} />
        </section>
      ))}
      {plain.length ? (
        <div className="grid gap-x-16 gap-y-9 md:grid-cols-2">
          {plain.map((group) => (
            <section key={group.title} className="md:only:col-span-2">
              <TaxonomyHeading>{group.title}</TaxonomyHeading>
              <PlainLinks links={group.links} />
            </section>
          ))}
        </div>
      ) : null}
    </nav>
  );
};

export default TaxonomyLinks;
