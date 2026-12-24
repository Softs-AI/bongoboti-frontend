"use client";

import {
  fabricsList,
  occasionsList,
} from "@/Components/utils/filterOptionData";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import { useContext } from "react";
import {
  LongArrow,
  MenuHeading,
  MenuList,
  rise,
  WEAVES,
  weavePhoto,
} from "./menuParts";

/**
 * The navbar's "Sarees" panel: the three weaves as folds that open when
 * pointed at, occasion and fabric as plain lists, and the full collection.
 *
 * Occasions and fabrics come from the admin; while those lists are empty the
 * standard ones the product filters use are shown instead.
 */
const SareesMenu = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { occasions, fabrics, categories }: ContextDataType =
    useContext(LocalDataContext);

  const occasionNames = (occasions ?? [])
    .map((o) => o.name?.trim())
    .filter(Boolean);
  const fabricNames = (fabrics ?? [])
    .map((f) => f.name?.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const occasionList = occasionNames.length
    ? occasionNames
    : occasionsList.filter((o) => o.value).map((o) => o.label);
  const fabricList = fabricNames.length
    ? fabricNames
    : fabricsList.filter((f) => f.value).map((f) => f.label);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,1.7fr)_minmax(0,1.7fr)_minmax(0,3fr)] lg:gap-10">
      <section className="menu-rise flex flex-col" style={rise(0)}>
        <MenuHeading>Shop by weave</MenuHeading>
        <div className="weave-folds mt-4 min-h-[320px] flex-1">
          {WEAVES.map((weave) => {
            const image = weavePhoto(categories, weave.match);
            return (
              <Link
                key={weave.slug}
                href={`/origin/${weave.slug}`}
                onClick={onNavigate}
                className="weave-fold"
              >
                {image ? (
                  <Image
                    src={generateProductImage(image)}
                    alt=""
                    fill
                    sizes="340px"
                    className="object-cover object-[50%_25%]"
                  />
                ) : null}
                <span className="weave-fold__text">
                  <span
                    className={`${displayFont.className} block text-[17px] font-semibold leading-tight xl:text-xl`}
                  >
                    {weave.name}
                  </span>
                  <span className="weave-fold__note">{weave.note}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section>
        <div className="menu-rise" style={rise(1)}>
          <MenuHeading>Occasion</MenuHeading>
        </div>
        <MenuList
          start={2}
          items={occasionList.map((name) => ({
            label: name,
            href: ROUTES.PRODUCTS.OCCASION(encodeURIComponent(name)),
          }))}
          onNavigate={onNavigate}
        />
      </section>

      <section>
        <div className="menu-rise" style={rise(2)}>
          <MenuHeading>Fabric</MenuHeading>
        </div>
        <MenuList
          start={3}
          items={fabricList.map((name) => ({
            label: name,
            href: ROUTES.PRODUCTS.FABRIC(encodeURIComponent(name)),
          }))}
          onNavigate={onNavigate}
        />
      </section>

      <section
        className="menu-rise flex min-h-[240px] flex-col justify-end rounded-2xl bg-[linear-gradient(160deg,#7a1232,#4d0a1f)] p-7 text-white"
        style={rise(4)}
      >
        <p
          className={`${displayFont.className} m-0 text-[30px] font-semibold leading-[1.15]`}
        >
          The new collection
        </p>
        <p className="m-0 mt-2.5 text-[15px] leading-6 text-[#f1d9de]">
          Fresh handloom sarees, straight from the loom.
        </p>
        <Link
          href={ROUTES.PRODUCTS.HOME}
          onClick={onNavigate}
          className="menu-arrow-host mt-6 inline-flex h-11 items-center justify-center gap-2.5 rounded-full bg-[#f3d9a4] text-[15px] font-semibold text-[#5f0e27] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f3d9a4]"
        >
          Shop all sarees
          <LongArrow />
        </Link>
        <Link
          href="/combo"
          onClick={onNavigate}
          className="mt-1.5 inline-flex h-10 items-center justify-center text-[15px] font-medium text-[#f3d9a4] transition-colors hover:text-white"
        >
          Combo deals
        </Link>
      </section>
    </div>
  );
};

export default SareesMenu;
