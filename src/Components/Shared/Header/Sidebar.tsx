"use client";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { attributesFor, valuePath } from "@/services/attributeServices";
import {
  SingleBrand,
  SingleCategory,
} from "@/services/bannerBrandCategoryServices";
import { displayFont } from "@/utils/displayFont";
import { Dialog, Transition } from "@headlessui/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, ReactNode, useContext } from "react";
import { PiXLight } from "react-icons/pi";
import logo from "../../../dummyImages/logo-white.png";
import { LongArrow } from "../LowerNavbar/menuParts";
import { CategoriesIcon, ComboIcon, OffersIcon, ShopIcon } from "./HeaderIcons";

type Props = {
  openFilterSlider: boolean;
  setOpenFilterSlider: (v: boolean) => void;
};

const MAIN_LINKS = [
  // On a phone the bottom bar's "Shop" already leads there.
  {
    label: "Collection",
    href: ROUTES.PRODUCTS.HOME,
    Icon: ShopIcon,
    notOnPhone: true,
  },
  { label: "Categories", href: ROUTES.CATEGORIES, Icon: CategoriesIcon },
  { label: "Offers", href: "/offers", Icon: OffersIcon },
  { label: "Combo deals", href: "/combo", Icon: ComboIcon },
];

/** How many values of one attribute the menu lists. */
const PER_LIST = 6;

const MORE_LINKS = [
  { label: "Track order", href: "/track" },
  { label: "Compare", href: ROUTES.COMPARE() },
  { label: "Reviews", href: ROUTES.REVIEWS },
  { label: "Videos", href: ROUTES.VIDEOS },
  { label: "Journal", href: ROUTES.BLOGS.HOME },
  { label: "Refer & Earn", href: ROUTES.REFER_AND_EARN },
];

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a1538]";

/** The header's navigation, for screens too narrow to show it in the bar. */
const Sidebar = ({ openFilterSlider, setOpenFilterSlider }: Props) => {
  const close = () => setOpenFilterSlider(false);

  return (
    <Transition.Root show={openFilterSlider} as={Fragment}>
      <Dialog
        as="div"
        className="relative"
        onClose={setOpenFilterSlider}
        style={{ zIndex: 999 }}
      >
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-[rgba(43,8,20,0.55)]" />
        </Transition.Child>

        <Transition.Child
          as={Fragment}
          enter="transform transition ease-[cubic-bezier(0.22,1,0.36,1)] duration-500"
          enterFrom="-translate-x-full"
          enterTo="translate-x-0"
          leave="transform transition ease-in duration-200"
          leaveFrom="translate-x-0"
          leaveTo="-translate-x-full"
        >
          <Dialog.Panel className="fixed inset-y-0 left-0 flex w-[88vw] max-w-[400px] flex-col bg-white shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-0 border-b-2 border-solid border-[#d9b26a] bg-[linear-gradient(120deg,#8a1538,#4d0a1f)] py-4 pl-5 pr-3">
              <Dialog.Title className="sr-only">Menu</Dialog.Title>
              <Link
                href={ROUTES.HOME}
                onClick={close}
                aria-label="Bongoboti home"
              >
                <Image
                  src={logo}
                  alt=""
                  sizes="200px"
                  className="h-[44px] w-auto"
                />
              </Link>
              <button
                type="button"
                onClick={close}
                aria-label="Close menu"
                className="flex h-11 w-11 items-center justify-center rounded-full text-[26px] text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                <PiXLight />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-10 pt-3">
              <SidebarLinks onNavigate={close} />
            </div>
          </Dialog.Panel>
        </Transition.Child>
      </Dialog>
    </Transition.Root>
  );
};

export default Sidebar;

const Heading = ({ children }: { children: ReactNode }) => (
  <h3
    className={`${displayFont.className} m-0 flex items-center gap-3 text-xl font-medium text-[#8a1538] after:h-px after:flex-1 after:bg-[#e6cfa3] after:content-['']`}
  >
    {children}
  </h3>
);

const TextLinks = ({
  links,
  onNavigate,
}: {
  links: { label: string; href: string }[];
  onNavigate: () => void;
}) => (
  <ul className="m-0 mt-1.5 grid list-none grid-cols-2 gap-x-4 p-0">
    {links.map((link) => (
      <li key={link.href} className="m-0">
        <Link
          href={link.href}
          onClick={onNavigate}
          className={`flex min-h-[44px] items-center py-2 text-base leading-snug text-[#4a3d41] transition-colors hover:text-[#8a1538] ${FOCUS}`}
        >
          {link.label}
        </Link>
      </li>
    ))}
  </ul>
);

const SidebarLinks = ({ onNavigate }: { onNavigate: () => void }) => {
  const { categories, brands, attributes }: ContextDataType =
    useContext(LocalDataContext);

  const pathname = usePathname();

  return (
    <nav aria-label="Menu">
      <ul className="mx-[-8px] my-0 list-none p-0">
        {MAIN_LINKS.map(({ label, href, Icon, notOnPhone }) => {
          const here = pathname === href;
          return (
            <li
              key={href}
              className={`m-0 ${notOnPhone ? "max-md:hidden" : ""}`}
            >
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={here ? "page" : undefined}
                className={`menu-arrow-host group flex min-h-[64px] items-center gap-4 rounded-2xl px-2 text-[#5f0e27] transition-colors hover:bg-[#fbf4f5] ${here ? "bg-[#fbf4f5]" : ""} ${FOCUS}`}
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#f8e9ed] transition-colors group-hover:bg-[#f3dfe4]">
                  <Icon />
                </span>
                <span
                  className={`${displayFont.className} flex-1 text-[22px] font-medium leading-tight`}
                >
                  {label}
                </span>
                <span className="pr-1 text-[#c9973f]">
                  <LongArrow />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      {categories?.length ? (
        <section className="mt-5">
          <Heading>Shop by category</Heading>
          <ul className="m-0 mt-4 grid list-none grid-cols-3 gap-x-3 gap-y-4 p-0">
            {categories.map((category: SingleCategory) => (
              <li key={category.slug} className="m-0">
                <Link
                  href={ROUTES.PRODUCTS.CATEGORY(category.slug)}
                  onClick={onNavigate}
                  className={`group block text-center ${FOCUS}`}
                >
                  <span className="relative block aspect-[4/5] overflow-hidden rounded-xl bg-[#f3dfe4]">
                    {category.imageUrl ? (
                      <Image
                        src={generateProductImage(category.imageUrl)}
                        alt=""
                        fill
                        sizes="130px"
                        className="object-cover object-[50%_20%] transition-transform duration-700 motion-safe:group-hover:scale-105"
                      />
                    ) : null}
                  </span>
                  {/* Every one of them is a saree; the word only takes room. */}
                  <span className="mt-1.5 block text-[15px] font-medium leading-tight text-[#2b1016]">
                    {category.name.replace(/\s+sarees?$/i, "")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {attributesFor(attributes, "showInMenu").map((attribute) => (
        <section key={attribute._id} className="mt-5">
          <Heading>{attribute.name}</Heading>
          <TextLinks
            links={attribute.values.slice(0, PER_LIST).map((value) => ({
              label: value.name,
              href: valuePath(attribute.slug, value.slug),
            }))}
            onNavigate={onNavigate}
          />
        </section>
      ))}

      {brands?.length ? (
        <section className="mt-5">
          <Heading>Brands</Heading>
          <TextLinks
            links={brands.map((brand: SingleBrand) => ({
              label: brand.name,
              href: ROUTES.BRANDS.VIEW(brand.slug),
            }))}
            onNavigate={onNavigate}
          />
        </section>
      ) : null}

      <section className="mt-5">
        <Heading>More</Heading>
        <TextLinks links={MORE_LINKS} onNavigate={onNavigate} />
      </section>
    </nav>
  );
};
