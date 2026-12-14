"use client";

import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import Image from "next/image";
import Link from "next/link";
import { useContext } from "react";
import { FiArrowRight } from "react-icons/fi";

/**
 * The navbar's "Sarees" dropdown: shop by occasion, by fabric, or by the region
 * the saree is woven in.
 */

const REGIONS = [
  {
    name: "Dhakai Jamdani",
    slug: "dhakai",
    note: "Fine muslin, woven-in motifs",
  },
  { name: "Tangail", slug: "tangail", note: "Light cotton and silk, bold borders" },
  { name: "Benarasi", slug: "benarasi", note: "Rich zari brocade for weddings" },
];

const SareesMenu = ({ onNavigate }: { onNavigate?: () => void }) => {
  const {
    occasions,
    isOccasionsLoading,
    fabrics,
    isFabricsLoading,
  }: ContextDataType = useContext(LocalDataContext);

  return (
    <div className="mx-auto max-h-[75vh] w-full max-w-[95vw] overflow-y-auto rounded-2xl border border-[#e7cad1] bg-white shadow-2xl sm:max-h-[80vh]">
      <div className="grid gap-0 md:grid-cols-12">
        {/* ------------------------------ occasions ----------------------------- */}
        <section className="border-b border-[#efdce1] p-4 md:col-span-4 md:border-b-0 md:border-r md:p-5">
          <SectionTitle
            title="Shop by occasion"
            subtitle="Wedding, Eid, Puja or every day"
          />
          {isOccasionsLoading ? (
            <SkeletonRows count={5} />
          ) : (
            // `m-0 list-none p-0`: the global stylesheet bullets and indents
            // every list.
            <ul className="m-0 grid list-none grid-cols-2 gap-1.5 p-0 md:grid-cols-1">
              {(occasions ?? []).map((type) => (
                <li key={type._id} className="m-0">
                  <Link
                    href={ROUTES.PRODUCTS.OCCASION(
                      encodeURIComponent(type.name),
                    )}
                    onClick={onNavigate}
                    className="group flex items-center justify-between gap-2.5 rounded-xl border border-[#efdce1] bg-[#fcf7f8] py-1.5 pl-1.5 pr-3 transition hover:border-[#e2a5b4] hover:bg-[#fbeff2]"
                  >
                    <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-[#f1dae0] ring-2 ring-white shadow-sm md:h-10 md:w-10">
                      {type.imageUrl ? (
                        <Image
                          src={generateProductImage(type.imageUrl)}
                          alt=""
                          fill
                          sizes="40px"
                          className="object-cover transition duration-300 group-hover:scale-110"
                        />
                      ) : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-gray-800 group-hover:text-[#6b1030] md:text-sm">
                        {type.name}
                      </span>
                      {type.brief ? (
                        <span className="hidden truncate text-[11px] text-gray-500 md:block">
                          {type.brief}
                        </span>
                      ) : null}
                    </span>
                    <FiArrowRight className="shrink-0 text-xs text-[#da2d58] transition group-hover:translate-x-0.5 group-hover:text-[#8a1538]" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* ------------------------------- fabrics ------------------------------ */}
        <section className="border-b border-[#efdce1] p-4 md:col-span-4 md:border-b-0 md:border-r md:p-5">
          <SectionTitle
            title="Shop by fabric"
            subtitle="Silk, cotton, katan, muslin and more"
          />
          {isFabricsLoading ? (
            <SkeletonRows count={5} />
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {(fabrics ?? [])
                .filter((fabric) => fabric?.name?.trim())
                .map((fabric) => (
                  <Link
                    key={fabric._id}
                    href={ROUTES.PRODUCTS.FABRIC(
                      encodeURIComponent(fabric.name),
                    )}
                    onClick={onNavigate}
                    className="rounded-full border border-[#e7cad1] bg-white px-3 py-1 text-xs text-gray-700 transition hover:border-[#8a1538] hover:bg-[#fbeff2] hover:text-[#6b1030]"
                  >
                    {fabric.name.replace(/\s+/g, " ").trim()}
                  </Link>
                ))}
            </div>
          )}
        </section>

        {/* ------------------------------- regions ------------------------------ */}
        <section className="p-4 md:col-span-4 md:p-5">
          <div className="flex h-full flex-col justify-between gap-4 rounded-2xl bg-gradient-to-br from-[#fbeff2] via-[#f8e5ea] to-[#f0c8d2] p-4">
            <div>
              <p className="text-sm font-semibold leading-snug text-gray-900 md:text-base">
                Shop by weave
              </p>
              <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
                {REGIONS.map((region) => (
                  <li key={region.slug} className="m-0">
                    <Link
                      href={`/origin/${region.slug}`}
                      onClick={onNavigate}
                      className="group block rounded-xl bg-white/80 px-3 py-2 transition hover:bg-white"
                    >
                      <span className="block text-sm font-semibold text-gray-800 group-hover:text-[#6b1030]">
                        {region.name}
                      </span>
                      <span className="block text-[11px] text-gray-500">
                        {region.note}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href={ROUTES.PRODUCTS.HOME}
              onClick={onNavigate}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#6b1030] md:text-sm"
            >
              Browse all sarees <FiArrowRight />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

const SectionTitle = ({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) => (
  <div className="mb-3">
    <h3 className="text-sm font-semibold text-[#6b1030] md:text-lg">{title}</h3>
    <p className="text-[11px] text-gray-500 md:text-xs">{subtitle}</p>
  </div>
);

const SkeletonRows = ({ count }: { count: number }) => (
  <div className="flex flex-col gap-2">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="h-8 animate-pulse rounded-lg bg-gray-100" />
    ))}
  </div>
);

export default SareesMenu;
