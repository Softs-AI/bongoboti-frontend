"use client";

import { fabricsList, occasionsList } from "@/Components/utils/filterOptionData";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import { useContext } from "react";
import { FiArrowRight } from "react-icons/fi";

/**
 * The navbar's "Sarees" panel: the three weaves as photo tiles, occasion and
 * fabric as plain lists, and a feature card for the full collection.
 *
 * Each weave borrows the photo of its matching category (Jamdani, Tangail,
 * Banarasi), so a new category image in the admin shows up here too.
 * Occasions and fabrics come from the admin; while those lists are empty the
 * standard ones the product filters use are shown instead.
 */
const WEAVES = [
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

const SareesMenu = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { occasions, fabrics, categories }: ContextDataType =
    useContext(LocalDataContext);

  const occasionNames = (occasions ?? []).map((o) => o.name?.trim()).filter(Boolean);
  const fabricNames = (fabrics ?? [])
    .map((f) => f.name?.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const occasionList = occasionNames.length
    ? occasionNames
    : occasionsList.filter((o) => o.value).map((o) => o.label);
  const fabricList = fabricNames.length
    ? fabricNames
    : fabricsList.filter((f) => f.value).map((f) => f.label);

  const imageFor = (match: string[]) =>
    categories?.find((c) =>
      match.some((m) => `${c.name} ${c.slug}`.toLowerCase().includes(m)),
    )?.imageUrl;

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      {/* ------------------------------ weaves ------------------------------ */}
      <section className="lg:col-span-5">
        <MenuHeading>Shop by weave</MenuHeading>
        <div className="grid grid-cols-3 gap-3">
          {WEAVES.map((weave) => {
            const image = imageFor(weave.match);
            return (
              <Link
                key={weave.slug}
                href={`/origin/${weave.slug}`}
                onClick={onNavigate}
                className="group relative block aspect-[3/4] overflow-hidden rounded-xl bg-gradient-to-br from-[#7a1434] to-[#2a0611]"
              >
                {image ? (
                  <Image
                    src={generateProductImage(image)}
                    alt=""
                    fill
                    sizes="200px"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                ) : null}
                <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-3 text-white">
                  <span
                    className={`${displayFont.className} block text-lg font-semibold leading-tight`}
                  >
                    {weave.name}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-white/75">
                    {weave.note}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* --------------------------- occasion / fabric ---------------------- */}
      <section className="lg:col-span-2">
        <MenuHeading>Occasion</MenuHeading>
        <MenuList
          items={occasionList.map((name) => ({
            label: name,
            href: ROUTES.PRODUCTS.OCCASION(encodeURIComponent(name)),
          }))}
          onNavigate={onNavigate}
        />
      </section>

      <section className="lg:col-span-2">
        <MenuHeading>Fabric</MenuHeading>
        <MenuList
          items={fabricList.map((name) => ({
            label: name,
            href: ROUTES.PRODUCTS.FABRIC(encodeURIComponent(name)),
          }))}
          onNavigate={onNavigate}
        />
      </section>

      {/* ------------------------------ feature ----------------------------- */}
      <section className="lg:col-span-3">
        <div className="relative flex h-full min-h-[240px] flex-col justify-between overflow-hidden rounded-2xl bg-[radial-gradient(120%_100%_at_0%_0%,#7a1434_0%,#4a0b1e_55%,#2a0611_100%)] p-6 text-white">
          <div
            aria-hidden
            className="absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, rgba(232,196,132,0.08) 0 1px, transparent 1px 18px), repeating-linear-gradient(-45deg, rgba(232,196,132,0.08) 0 1px, transparent 1px 18px)",
            }}
          />
          <div className="relative">
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#e8c484]">
              Just woven
            </p>
            <p
              className={`${displayFont.className} mt-2 text-2xl font-semibold leading-tight`}
            >
              The new <span className="italic text-[#e8c484]">collection</span>
            </p>
            <p className="mt-2 text-sm text-white/70">
              Fresh handloom sarees, straight from the loom.
            </p>
          </div>
          <div className="relative mt-6 flex flex-col gap-2">
            <Link
              href={ROUTES.PRODUCTS.HOME}
              onClick={onNavigate}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-white text-[11px] font-semibold uppercase tracking-[0.18em] text-[#200f13] transition hover:bg-[#f6e7c8]"
            >
              Shop all sarees <FiArrowRight />
            </Link>
            <Link
              href="/combo"
              onClick={onNavigate}
              className="inline-flex h-10 items-center justify-center rounded-full border border-white/30 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition hover:border-white"
            >
              Combo deals
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export const MenuHeading = ({ children }: { children: React.ReactNode }) => (
  <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-gray-400">
    {children}
  </p>
);

const MenuList = ({
  items,
  onNavigate,
}: {
  items: { label: string; href: string }[];
  onNavigate?: () => void;
}) => (
  <ul className="!ml-0 flex list-none flex-col gap-1">
    {items.map((item) => (
      <li key={item.href} className="!mb-0">
        <Link
          href={item.href}
          onClick={onNavigate}
          className="group flex items-center justify-between py-1.5 text-[15px] text-gray-700 transition hover:text-primary"
        >
          <span className="relative after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 group-hover:after:scale-x-100">
            {item.label}
          </span>
          <FiArrowRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
        </Link>
      </li>
    ))}
  </ul>
);

export default SareesMenu;
