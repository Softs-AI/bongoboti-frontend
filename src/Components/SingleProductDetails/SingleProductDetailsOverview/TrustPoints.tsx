"use client";
import { useContactInfo } from "@/hooks/useContactInfo";
import type { ContactInfo } from "@/utils/contactInfo";
import { PiHandCoins, PiHeadset, PiSealCheck } from "react-icons/pi";

/**
 * The three reassurances under the buy box. "Cash on delivery" is the detail
 * under secure payment because COD is the only method checkout accepts.
 */
const trustPointsFor = (contact: ContactInfo) => [
  { icon: PiSealCheck, title: "100% Authentic", detail: "Genuine products" },
  { icon: PiHandCoins, title: "Secure Payment", detail: "Cash on delivery" },
  // Phone from admin → Shop Settings; without one, point to the contact page.
  contact.phone
    ? {
        icon: PiHeadset,
        title: "Help Center",
        detail: contact.phoneDisplay,
        href: contact.phoneHref,
      }
    : {
        icon: PiHeadset,
        title: "Help Center",
        detail: "Contact us",
        href: "/contact-us",
      },
];

const TrustPoints = ({ className = "" }: { className?: string }) => {
  const trustPoints = trustPointsFor(useContactInfo());

  return (
    <ul
      className={`m-0 list-none grid-cols-3 gap-x-2 rounded-2xl bg-white px-2 py-5 sm:px-4 lg:bg-[#fbf4f5] ${className}`}
    >
      {trustPoints.map(({ icon: Icon, title, detail, href }) => {
        const body = (
          <>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#f8e9ed] text-2xl text-[#8a1538]">
              <Icon aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold leading-5 text-[#2b1016]">
                {title}
              </span>
              <span className="block whitespace-nowrap text-xs leading-5 text-[#6d5a60] sm:text-[13px]">
                {detail}
              </span>
            </span>
          </>
        );

        return (
          <li key={title} className="m-0">
            {href ? (
              <a href={href} className={`${trustClass} hover:opacity-80`}>
                {body}
              </a>
            ) : (
              <div className={trustClass}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
};

export default TrustPoints;

const trustClass =
  "flex h-full flex-col items-center gap-2 rounded-lg text-center transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8a1538]";
