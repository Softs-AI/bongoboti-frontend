"use client";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import Link from "next/link";
import { useContext } from "react";
import Marque from "react-fast-marquee";
import { FiPhone, FiShield, FiTruck } from "react-icons/fi";

const PHONE = "+8801XXX-XXXXXX";

const UpperNavbar = () => {
  const { shopSettings }: ContextDataType = useContext(LocalDataContext);
  const message: string = shopSettings?.upperNavbarScrollText?.[0] ?? "";

  return (
    <div className="flex h-8 w-full items-center gap-3 overflow-hidden border-b border-[#eddadf] bg-[#faf3f5] px-4 text-[12px] text-gray-600 md:px-6 lg:px-20 xl:px-28">
      <p className="hidden shrink-0 items-center gap-1.5 md:flex">
        <FiShield className="h-3.5 w-3.5 text-[#8a1538]" aria-hidden />
        100% authentic products
      </p>

      {/* Phones: scrolling; wider screens: one quiet centred line. */}
      <div className="min-w-0 flex-1 md:hidden">
        {message ? (
          <Marque speed={40} gradient={false} pauseOnHover>
            <span className="whitespace-nowrap px-6 font-medium text-gray-700">{message}</span>
          </Marque>
        ) : null}
      </div>
      <p className="hidden min-w-0 flex-1 truncate text-center font-medium text-gray-700 md:block">
        {message}
      </p>

      <div className="flex shrink-0 items-center gap-4">
        <a
          href={`tel:${PHONE}`}
          className="hidden items-center gap-1.5 transition hover:text-[#6b1030] md:flex"
        >
          <FiPhone className="h-3.5 w-3.5" aria-hidden />
          {PHONE}
        </a>
        <span className="hidden h-3 w-px bg-[#e0c4cb] md:block" aria-hidden />
        <Link
          href="/track"
          className="flex items-center gap-1.5 font-semibold text-[#850f2c] transition hover:text-[#8a1538]"
        >
          <FiTruck className="h-3.5 w-3.5" aria-hidden />
          Track order
        </Link>
      </div>
    </div>
  );
};

export default UpperNavbar;
