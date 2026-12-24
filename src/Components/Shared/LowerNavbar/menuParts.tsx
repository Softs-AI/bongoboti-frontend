import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { SingleCategory } from "@/services/bannerBrandCategoryServices";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import { type CSSProperties, type ReactNode } from "react";

/** The three weaves, each borrowing the photo of its matching category. */
export const WEAVES = [
  {
    name: "Dhakai Jamdani",
    slug: "dhakai",
    note: "Fine muslin, woven-in motifs",
    match: ["jamdani", "dhakai"],
  },
  {
    name: "Tangail",
    slug: "tangail",
    note: "Light cotton & silk, bold borders",
    match: ["tangail"],
  },
  {
    name: "Benarasi",
    slug: "benarasi",
    note: "Rich zari brocade for weddings",
    match: ["banarasi", "benarasi"],
  },
];

export const weavePhoto = (
  categories: SingleCategory[] | undefined,
  match: string[],
) =>
  categories?.find((c) =>
    match.some((m) => `${c.name} ${c.slug}`.toLowerCase().includes(m)),
  )?.imageUrl;

/** The weaves as folds for `MenuFolds`. */
export const weaveFolds = (categories: SingleCategory[] | undefined) =>
  WEAVES.map(({ name, slug, note, match }) => {
    const photo = weavePhoto(categories, match);
    return {
      label: name,
      note,
      href: `/origin/${slug}`,
      photo: photo ? generateProductImage(photo) : undefined,
    };
  });

/** Place in the order the menu's parts rise into view. */
export const rise = (order: number) => ({ "--rise": order }) as CSSProperties;

export const MenuHeading = ({ children }: { children: ReactNode }) => (
  <p
    className={`${displayFont.className} m-0 text-[21px] font-semibold leading-7 text-[#5f0e27]`}
  >
    {children}
  </p>
);

export const LongArrow = ({ className = "" }: { className?: string }) => (
  <svg
    className={`menu-arrow shrink-0 ${className}`}
    viewBox="0 0 16 10"
    width="16"
    height="10"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M1 5h14" />
    <path d="m11 1 4 4-4 4" />
  </svg>
);

/** Plain list of links; a gold thread draws out before the one pointed at. */
export const MenuList = ({
  items,
  start = 0,
  onNavigate,
}: {
  items: { label: string; href: string }[];
  /** Where its first line comes in the menu's order of rising. */
  start?: number;
  onNavigate?: () => void;
}) => (
  <ul className="m-0 mt-3 list-none p-0">
    {items.map((item, index) => (
      <li key={item.href} className="menu-rise m-0" style={rise(start + index)}>
        <Link
          href={item.href}
          onClick={onNavigate}
          className="menu-thread block py-[5px] text-[15px] leading-6 text-[#4a3d41]"
        >
          <span>{item.label}</span>
        </Link>
      </li>
    ))}
  </ul>
);

/** Photos side by side; the one pointed at opens like a fold of cloth. */
export const MenuFolds = ({
  title,
  items,
  sizes = "340px",
  onNavigate,
}: {
  title: string;
  items: { label: string; href: string; note?: string; photo?: string }[];
  sizes?: string;
  onNavigate?: () => void;
}) => (
  <section className="menu-rise flex flex-col" style={rise(0)}>
    <MenuHeading>{title}</MenuHeading>
    <div className="weave-folds mt-4 min-h-[336px] flex-1">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          className="weave-fold"
        >
          {item.photo ? (
            <Image
              src={item.photo}
              alt=""
              fill
              sizes={sizes}
              className="object-cover object-[50%_16%]"
            />
          ) : null}
          <span className="weave-fold__text">
            <span
              className={`${displayFont.className} block text-[17px] font-semibold leading-tight xl:text-xl`}
            >
              {item.label}
            </span>
            {item.note ? (
              <span className="weave-fold__note">{item.note}</span>
            ) : null}
          </span>
        </Link>
      ))}
    </div>
  </section>
);

/**
 * The panel every menu ends with: a woman in a saree, fading into burgundy
 * under the words, with one main link and one quieter.
 */
export const MenuPromo = ({
  title,
  text,
  photo,
  main,
  other,
  onNavigate,
}: {
  title: string;
  text: string;
  /** An image key of the shop, e.g. a category's photo. */
  photo?: string;
  main: { label: string; href: string };
  other: { label: string; href: string };
  onNavigate?: () => void;
}) => (
  <section
    className="menu-rise group/promo relative isolate flex min-h-[384px] flex-col justify-end overflow-hidden rounded-2xl bg-[linear-gradient(to_bottom,#5a0d25_64%,#4d0a1f)] p-6 text-white"
    style={rise(4)}
  >
    {photo ? (
      // Only the upper part, so that the words never cover her face.
      <span className="absolute inset-x-0 top-0 -z-10 block h-[64%] overflow-hidden">
        <Image
          src={generateProductImage(photo)}
          alt=""
          fill
          sizes="(min-width: 1024px) 380px, 100vw"
          className="object-cover object-[50%_10%] transition-transform duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover/promo:scale-[1.04]"
        />
        <span
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(to_top,#5a0d25,rgba(90,13,37,0.75)_22%,transparent_50%)]"
        />
      </span>
    ) : null}
    <p
      className={`${displayFont.className} m-0 text-[28px] font-medium leading-[1.15] [text-wrap:balance]`}
    >
      {title}
    </p>
    <p className="m-0 mt-2 text-[15px] leading-6 text-[#f8ecef]">{text}</p>
    <Link
      href={main.href}
      onClick={onNavigate}
      className="menu-arrow-host mt-4 inline-flex h-11 items-center justify-center gap-2.5 rounded-full bg-[#f3d9a4] text-[15px] font-semibold text-[#5f0e27] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f3d9a4]"
    >
      {main.label}
      <LongArrow />
    </Link>
    <Link
      href={other.href}
      onClick={onNavigate}
      className="-mb-2 mt-1 inline-flex h-10 items-center justify-center text-[15px] font-medium text-[#f3d9a4] decoration-[#d9b26a] underline-offset-[6px] transition-colors hover:text-white hover:underline"
    >
      {other.label}
    </Link>
  </section>
);

/** Photos, two lists, panel: the columns the menus share. */
export const MENU_GRID =
  "grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,1.7fr)_minmax(0,1.7fr)_minmax(0,3fr)] lg:gap-10";
