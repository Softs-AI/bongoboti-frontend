import { SingleCategory } from "@/services/bannerBrandCategoryServices";
import { displayFont } from "@/utils/displayFont";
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
