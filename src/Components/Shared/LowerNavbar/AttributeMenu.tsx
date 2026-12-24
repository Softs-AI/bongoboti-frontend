"use client";

import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { attributesFor, valuePath } from "@/services/attributeServices";
import Link from "next/link";
import { useContext } from "react";
import { FiArrowRight } from "react-icons/fi";

/** How many values of one attribute the panel lists. */
const PER_COLUMN = 10;

/** The navbar's "Shop by" panel: one column per attribute shown in the menu. */
const AttributeMenu = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { attributes }: ContextDataType = useContext(LocalDataContext);

  return (
    <div className="grid grid-cols-2 gap-8 lg:grid-cols-4 lg:gap-10">
      {attributesFor(attributes, "showInMenu").map((attribute) => (
        <section key={attribute._id}>
          <MenuHeading>{attribute.name}</MenuHeading>
          <MenuList
            items={attribute.values.slice(0, PER_COLUMN).map((value) => ({
              label: value.name,
              href: valuePath(attribute.slug, value.slug),
            }))}
            onNavigate={onNavigate}
          />
        </section>
      ))}
      <section>
        <Link
          href={ROUTES.PRODUCTS.HOME}
          onClick={onNavigate}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-primary px-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-white"
        >
          Shop all <FiArrowRight />
        </Link>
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

export default AttributeMenu;
