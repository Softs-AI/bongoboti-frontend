import { ROUTES } from "@/Routes";
import {
  attributesFor,
  StoreAttribute,
  valuePath,
} from "@/services/attributeServices";
import { getList } from "@/Components/LandingPage/Showcases/getSarees";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { BsInstagram, BsWhatsapp, BsYoutube } from "react-icons/bs";
import { FaFacebook, FaLinkedin, FaTiktok, FaTwitter } from "react-icons/fa";
import { getContactInfo } from "@/services/shopSettings";
import { SocialNetwork, whatsappHref } from "@/utils/contactInfo";
import type { IconType } from "react-icons";
import { PiEnvelopeSimple, PiMapPin, PiPhone } from "react-icons/pi";
import Lively from "@/Components/ReusableComponents/Lively";
import ReferBand from "./ReferBand";
import logo from "../../../dummyImages/logo-white.png";

const shopLinks = [
  { label: "All Sarees", href: ROUTES.PRODUCTS.HOME },
  { label: "Brands", href: ROUTES.BRANDS.HOME },
  { label: "Categories", href: ROUTES.CATEGORIES },
  { label: "Refer & Earn", href: ROUTES.REFER_AND_EARN },
  { label: "Journal", href: ROUTES.BLOGS.HOME },
];

const helpLinks = [
  { label: "About Us", href: ROUTES.ABOUT_US },
  { label: "Contact Us", href: ROUTES.CONTACT_US },
  { label: "FAQ", href: ROUTES.FAQ },
  { label: "Reviews", href: ROUTES.REVIEWS },
  { label: "Return & Refund", href: ROUTES.RETURN_AND_REFUND },
  { label: "Shipping & Delivery", href: ROUTES.SHIPPING_AND_DELIVERY },
  { label: "Terms & Conditions", href: ROUTES.TERMS_AND_CONDITIONS },
  { label: "Privacy Policy", href: ROUTES.PRIVACY_POLICY },
  // { label: "Sitemap", href: ROUTES.SITEMAP.HOME },
];

const SOCIAL_ICONS: Record<SocialNetwork, IconType> = {
  facebook: FaFacebook,
  instagram: BsInstagram,
  youtube: BsYoutube,
  tiktok: FaTiktok,
  twitter: FaTwitter,
  linkedin: FaLinkedin,
};

/* One text size and one line height throughout; only the headings differ. */
const LINE = "block w-fit py-2 leading-6";
const LINK = `${LINE} footer-link transition-colors hover:text-[#f3d9a4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f3d9a4]`;
const HEADING = `footer-heading ${displayFont.className} m-0 mb-3 text-[22px] font-medium leading-tight text-[#f3d9a4] lg:mb-6 lg:text-[27px] after:mt-3 after:block after:h-[2px] after:w-12 after:bg-[linear-gradient(to_right,#d9b26a,#f3d9a4)] after:content-['']`;
/* A gold hairline before each column on a computer, fading at both ends. */
const COLUMN =
  "xl:bg-[linear-gradient(to_bottom,transparent,rgba(217,178,106,0.45)_18%,rgba(217,178,106,0.45)_82%,transparent)] xl:bg-[length:1px_100%] xl:bg-no-repeat xl:pl-10 2xl:pl-14";
const SEAL =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-solid border-[rgba(217,178,106,0.55)] text-[21px] text-[#f3d9a4] transition-colors";
const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3d9a4]";

const LinkColumn = ({
  title,
  label,
  links,
}: {
  title: string;
  label: string;
  links: { label: string; href: string }[];
}) => (
  <Lively as="nav" aria-label={label} className={COLUMN}>
    <h3 className={HEADING}>{title}</h3>
    <ul className="m-0 list-none p-0">
      {links.map((link, index) => (
        <li
          key={link.label}
          className="lively-rise m-0"
          style={{ "--i": index + 1 } as CSSProperties}
        >
          <Link href={link.href} className={LINK}>
            <span>{link.label}</span>
          </Link>
        </li>
      ))}
    </ul>
  </Lively>
);

/** One way to reach the shop, its icon in a gold ring. */
const ContactLine = ({
  index,
  Icon,
  href,
  children,
}: {
  index: number;
  Icon: IconType;
  href?: string;
  children: ReactNode;
}) => {
  const inside = (
    <>
      <span
        className={`${SEAL} footer-seal group-hover:bg-[#f3d9a4] group-hover:text-[#4d0a1f]`}
      >
        <Icon aria-hidden />
      </span>
      <span className="min-w-0 leading-6 [overflow-wrap:anywhere]">
        {children}
      </span>
    </>
  );
  const row = "flex w-fit max-w-full items-center gap-3.5";
  return (
    <li className="lively-rise m-0" style={{ "--i": index } as CSSProperties}>
      {href ? (
        <a
          href={href}
          className={`${row} group transition-colors hover:text-[#f3d9a4] ${FOCUS}`}
        >
          {inside}
        </a>
      ) : (
        <p className={`${row} m-0`}>{inside}</p>
      )}
    </li>
  );
};

/**
 * Contact details and social links come from admin → Shop Settings; anything
 * left empty there is simply not shown.
 */
const Footer = async () => {
  const [contact, attributes] = await Promise.all([
    getContactInfo(),
    getList<StoreAttribute>("/attributes"),
  ]);
  // The first values of the last attribute on the home page, in the admin's order.
  const closing = attributesFor(attributes, "showOnHome").at(-1);
  const links = [
    ...(closing?.values.slice(0, 3).map((value) => ({
      label: value.name,
      href: valuePath(closing.slug, value.slug),
    })) ?? []),
    ...shopLinks,
  ];
  const whatsapp = whatsappHref(
    contact,
    "Hi Bongoboti! I'd like to order a saree.",
  );

  return (
    <>
      <ReferBand />
      <Lively>
        <div aria-hidden className="footer-edge" />
      </Lively>
      <footer className="bg-[radial-gradient(120%_130%_at_0%_0%,#7a1232,#5a0d25_42%,#3f0819)] px-4 text-base text-[#f5e6ea] sm:px-6 lg:px-10 lg:text-[17px] xl:px-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-11 py-14 sm:grid-cols-3 lg:py-20 xl:grid-cols-[1.35fr_0.9fr_1.05fr_1.3fr] xl:gap-x-8">
          <Lively className="col-span-2 sm:col-span-3 xl:col-span-1">
            <div className="lively-rise">
              <Link
                href={ROUTES.HOME}
                aria-label="Bongoboti home"
                className="block w-fit focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3d9a4]"
              >
                <Image
                  src={logo}
                  alt="Bongoboti — Sarees in Bangladesh"
                  sizes="300px"
                  className="h-auto w-[220px] lg:w-[270px]"
                />
              </Link>
            </div>
            <p
              style={{ "--i": 2 } as CSSProperties}
              className="lively-rise m-0 mt-6 max-w-[36em] leading-[1.75] lg:mt-9 xl:max-w-[23em]"
            >
              Authentic Dhakai Jamdani, Tangail and Benarasi sarees for
              weddings, festivals and every day. Handpicked fabrics, honest
              details, delivered across Bangladesh.
            </p>
            <div
              style={{ "--i": 4 } as CSSProperties}
              className="lively-rise mt-7 flex flex-wrap items-center gap-3 lg:mt-9"
            >
              {/* Ordering over WhatsApp is a real, working action — unlike a
                  newsletter box, which has no endpoint behind it yet. */}
              {whatsapp ? (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`gold-sheen inline-flex min-h-[48px] items-center gap-2.5 whitespace-nowrap rounded-full bg-[linear-gradient(100deg,#f3d9a4,#e3bd7c)] px-6 text-base font-semibold text-[#4d0a1f] transition-[filter] [--sheen:rgba(255,255,255,0.55)] hover:brightness-110 ${FOCUS}`}
                >
                  <BsWhatsapp aria-hidden className="h-[19px] w-[19px]" />
                  Order on WhatsApp
                </a>
              ) : null}
              {contact.socials.map(({ network, href, label }) => {
                const Icon = SOCIAL_ICONS[network];
                return (
                  <a
                    key={network}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className={`${SEAL} !h-12 !w-12 hover:bg-[#f3d9a4] hover:text-[#4d0a1f] ${FOCUS}`}
                  >
                    <Icon aria-hidden />
                  </a>
                );
              })}
            </div>
          </Lively>

          <LinkColumn title="Shop" label="Shop" links={links} />
          <LinkColumn
            title="Customer care"
            label="Customer service"
            links={helpLinks}
          />

          <Lively className={`col-span-2 sm:col-span-1 ${COLUMN}`}>
            <h3 className={HEADING}>Get in touch</h3>
            <ul className="m-0 list-none space-y-4 p-0 pt-1">
              {contact.phone ? (
                <ContactLine index={1} Icon={PiPhone} href={contact.phoneHref}>
                  {contact.phoneDisplay}
                </ContactLine>
              ) : null}
              {contact.email ? (
                <ContactLine
                  index={2}
                  Icon={PiEnvelopeSimple}
                  href={contact.emailHref}
                >
                  {contact.email}
                </ContactLine>
              ) : null}
              {contact.address ? (
                <ContactLine index={3} Icon={PiMapPin}>
                  {contact.address}
                </ContactLine>
              ) : null}
            </ul>
          </Lively>
        </div>

        {/* pb clears the fixed mobile nav in StoreHeader.tsx; centred, so that the
            sound button in the corner never covers it. */}
        <div className="flex flex-col items-center gap-1 border-0 border-t border-solid border-[rgba(217,178,106,0.35)] pb-28 pt-6 text-center text-base md:flex-row md:justify-center md:gap-8 md:pb-8 md:pt-8">
          <p className="m-0">
            © {new Date().getFullYear()} Bongoboti. All rights reserved.
          </p>
          <p className="m-0">
            Developed by{" "}
            <Link
              href="https://www.softs.ai/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#f3d9a4] hover:underline"
            >
              SOFTS.AI
            </Link>
          </p>
        </div>
      </footer>
    </>
  );
};

export default Footer;
