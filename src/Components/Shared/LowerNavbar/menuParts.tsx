import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { StoreAttribute, valuePath } from "@/services/attributeServices";
import { SingleCategory } from "@/services/bannerBrandCategoryServices";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import { type CSSProperties, type ReactNode } from "react";

/** How many values the menus show as photos. */
const FOLDS = 3;

/** "Katan Saree" reads as "Katan" where everything is a saree. */
export const shortName = (name: string) =>
  name.trim().replace(/\s+sarees?$/i, "");

/**
 * The category of the same name lends a value its photo; failing that, one
 * that mentions it ("Silk" must not take the photo of "Half Silk").
 */
export const categoryPhoto = (
  categories: SingleCategory[] | undefined,
  name: string,
) => {
  const wanted = name.trim().toLowerCase();
  return (
    categories?.find(
      (c) => c.imageUrl && shortName(c.name).toLowerCase() === wanted,
    ) ??
    categories?.find((c) =>
      `${c.name} ${c.slug}`.toLowerCase().includes(wanted),
    )
  )?.imageUrl;
};

/** An attribute's most used values as folds for `MenuFolds`. */
export const valueFolds = (
  attribute: StoreAttribute,
  categories: SingleCategory[] | undefined,
) =>
  [...attribute.values]
    .sort((a, b) => b.count - a.count)
    .slice(0, FOLDS)
    .map((value) => {
      const photo = value.imageUrl || categoryPhoto(categories, value.name);
      return {
        label: value.name,
        note: value.brief,
        href: valuePath(attribute.slug, value.slug),
        photo: photo ? generateProductImage(photo) : undefined,
      };
    });

/** Place in the order the menu's parts rise into view. */
export const rise = (order: number) => ({ "--rise": order }) as CSSProperties;

/** A title with a gold thread running out to the end of its column. */
export const MenuHeading = ({ children }: { children: ReactNode }) => (
  <p
    className={`${displayFont.className} menu-heading m-0 flex items-center gap-4 text-[21px] font-semibold leading-7 text-[#5f0e27]`}
  >
    <span>{children}</span>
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

export interface MenuItem {
  label: string;
  href: string;
  note?: string;
  photo?: string;
  icon?: ReactNode;
}

/**
 * A list of links. Items with a photo or an icon are rows with a picture; the
 * rest are plain lines, where a gold thread draws out before the word.
 */
export const MenuList = ({
  items,
  start = 0,
  className = "",
  onNavigate,
}: {
  items: MenuItem[];
  /** Where its first line comes in the menu's order of rising. */
  start?: number;
  className?: string;
  onNavigate?: () => void;
}) => (
  <ul className={`m-0 mt-3 list-none p-0 ${className}`}>
    {items.map((item, index) => (
      <li key={item.href} className="menu-rise m-0" style={rise(start + index)}>
        {item.photo || item.icon ? (
          <Link
            href={item.href}
            onClick={onNavigate}
            className="menu-row menu-arrow-host"
          >
            <span className="menu-row__picture">
              {item.photo ? (
                <Image
                  src={item.photo}
                  alt=""
                  fill
                  sizes="56px"
                  className="object-cover object-[50%_12%]"
                />
              ) : (
                item.icon
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span
                className={`${displayFont.className} block text-[17px] font-medium leading-6`}
              >
                {item.label}
              </span>
              {item.note ? (
                <span className="hidden text-[13.5px] leading-5 text-[#6d5a60] xl:block">
                  {item.note}
                </span>
              ) : null}
            </span>
            <LongArrow className="menu-row__arrow" />
          </Link>
        ) : (
          <Link
            href={item.href}
            onClick={onNavigate}
            className={`${displayFont.className} menu-thread block py-[6px] text-[16.5px] font-medium leading-6 text-[#3a0b1a]`}
          >
            <span>{item.label}</span>
          </Link>
        )}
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
  items: MenuItem[];
  sizes?: string;
  onNavigate?: () => void;
}) => (
  <section className="menu-rise flex flex-col" style={rise(0)}>
    <MenuHeading>{title}</MenuHeading>
    <div className="weave-folds mt-4 min-h-[348px] flex-1">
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
              className={`${displayFont.className} block text-[15px] font-medium leading-tight xl:text-[17.5px] min-[1440px]:text-xl 2xl:text-[23px]`}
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
 * The card every menu ends with: a woman in a saree inside a thin gold frame,
 * the words at her feet, with one main link and one quieter.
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
    className="menu-promo menu-rise group/promo relative isolate flex min-h-[392px] flex-col justify-end overflow-hidden rounded-2xl bg-[linear-gradient(#6b1130,#4a0a1e)] p-7 text-white"
    style={rise(4)}
  >
    {photo ? (
      // Only the upper part, so that the words never cover her face.
      <span className="menu-promo__photo">
        <Image
          src={generateProductImage(photo)}
          alt=""
          fill
          sizes="(min-width: 1024px) 460px, 100vw"
          className="object-cover object-[50%_8%] transition-transform duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover/promo:scale-[1.05]"
        />
      </span>
    ) : null}
    <p
      className={`${displayFont.className} m-0 text-[30px] font-medium leading-[1.12] [text-wrap:balance]`}
    >
      {title}
    </p>
    <p className="m-0 mt-2 text-[15px] leading-6 text-[#fbeef1]">{text}</p>
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
      <Link
        href={main.href}
        onClick={onNavigate}
        className="menu-arrow-host inline-flex h-11 items-center gap-2.5 rounded-full bg-[linear-gradient(120deg,#fbe9c3,#ecca86)] px-5 text-[15px] font-semibold text-[#5f0e27] transition-[filter] hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f3d9a4]"
      >
        {main.label}
        <LongArrow />
      </Link>
      <Link
        href={other.href}
        onClick={onNavigate}
        className="inline-flex h-10 items-center text-[15px] font-medium text-[#f3d9a4] underline decoration-[#d9b26a]/60 decoration-1 underline-offset-[6px] transition-colors hover:text-white"
      >
        {other.label}
      </Link>
    </div>
  </section>
);

/** Photos, two lists, panel: the columns the menus share. */
export const MENU_GRID =
  "grid gap-8 lg:grid-cols-[minmax(0,4.2fr)_minmax(0,1.9fr)_minmax(0,1.9fr)_minmax(0,3fr)] lg:gap-8 xl:gap-10";
