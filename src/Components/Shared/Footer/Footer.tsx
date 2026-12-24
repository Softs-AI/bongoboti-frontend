import { ROUTES } from "@/Routes";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import { BiPhone } from "react-icons/bi";
import { BsInstagram, BsWhatsapp, BsYoutube } from "react-icons/bs";
import { FaFacebook, FaLinkedin, FaTiktok, FaTwitter } from "react-icons/fa";
import { getContactInfo } from "@/services/shopSettings";
import { SocialNetwork, whatsappHref } from "@/utils/contactInfo";
import type { IconType } from "react-icons";
import { FiGift } from "react-icons/fi";
import { HiOutlineArrowRight } from "react-icons/hi";
import { IoLocation } from "react-icons/io5";
import { MdEmail } from "react-icons/md";
import {
  TbShieldCheck,
  TbTruckDelivery,
  TbWallet,
  TbArrowBackUp,
} from "react-icons/tb";
import logo from "../../../dummyImages/logo-white.png";

/**
 * The four promises that lead the footer. Every one of these is a claim the
 * store already makes elsewhere on the site — COD is the only payment method in
 * checkout, so nothing here advertises a method we do not actually take.
 */
const trustBadges = [
  {
    icon: TbShieldCheck,
    title: "100% Authentic",
    detail: "Genuine handloom sarees",
  },
  { icon: TbWallet, title: "Cash on Delivery", detail: "Pay when it arrives" },
  {
    icon: TbTruckDelivery,
    title: "Nationwide Delivery",
    detail: "Inside & outside Dhaka",
  },
  {
    icon: TbArrowBackUp,
    title: "Damaged or Wrong Item?",
    detail: "Report within 7 working days",
  },
];

const shopLinks = [
  { label: "Dhakai Jamdani", href: "/origin/dhakai" },
  { label: "Tangail", href: "/origin/tangail" },
  { label: "Benarasi", href: "/origin/benarasi" },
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

/** Gold rule under each column heading. */
const ColumnHeading = ({ children }: { children: React.ReactNode }) => (
  <h3
    className={`${displayFont.className} relative pb-3 text-xl font-medium text-[#f3d9a4]`}
  >
    {children}
    <span className="absolute bottom-0 left-0 h-[2px] w-10 bg-[#d9b26a]" />
  </h3>
);

const FooterLink = ({ href, label }: { href: string; label: string }) => (
  <li>
    <Link
      href={href}
      className="group inline-flex items-center gap-1.5 rounded text-sm text-[#f1cfd8] transition-colors duration-200 hover:text-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary focus-visible:ring-offset-2 focus-visible:ring-offset-[#2c1017]"
    >
      <HiOutlineArrowRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100" />
      <span className="-translate-x-4 transition-transform duration-200 group-hover:translate-x-0">
        {label}
      </span>
    </Link>
  </li>
);

/**
 * Contact details and social links come from admin → Shop Settings; anything
 * left empty there is simply not shown.
 */
const Footer = async () => {
  const contact = await getContactInfo();
  const whatsapp = whatsappHref(
    contact,
    "Hi Bongoboti! I'd like to order a saree.",
  );

  return (
    <footer className="relative overflow-hidden bg-gradient-to-b from-[#4a0a22] via-[#5a0c28] to-[#6b1030] text-[#e6cdd3]">
      {/* Warm glow behind the brand column, purely decorative. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-10 h-64 w-64 rounded-full bg-tertiary/10 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-[1400px] px-4 md:px-10 lg:px-16">
        {/* Trust strip */}
        <ul className="m-0 grid list-none grid-cols-2 gap-3 border-b border-white/10 py-8 md:grid-cols-4 md:gap-4 md:py-10">
          {trustBadges.map(({ icon: Icon, title, detail }) => (
            <li
              key={title}
              className="m-0 flex items-center gap-3 rounded-2xl bg-white/[0.04] p-3 ring-1 ring-white/10 transition-colors duration-200 hover:bg-white/[0.07] md:p-4"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-tertiary/20 text-tertiary">
                <Icon className="h-6 w-6" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold text-white md:text-sm">
                  {title}
                </span>
                <span className="block text-xs text-[#f1cfd8] md:text-[13px]">
                  {detail}
                </span>
              </span>
            </li>
          ))}
        </ul>

        {/* Main columns */}
        <div className="grid grid-cols-1 gap-10 py-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link href={ROUTES.HOME} aria-label="Bongoboti home">
              <Image
                src={logo}
                alt="Bongoboti — Sarees in Bangladesh"
                height={100}
                width={100}
                className="h-[70px] w-auto"
              />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#f1cfd8]">
              Authentic Dhakai Jamdani, Tangail and Benarasi sarees for
              weddings, festivals and every day. Handpicked fabrics, honest
              details, delivered across Bangladesh.
            </p>

            {/* Refer & Earn highlight */}
            <Link
              href={ROUTES.REFER_AND_EARN}
              className="group mt-6 flex max-w-sm items-center gap-3 rounded-2xl bg-gradient-to-r from-[#a3173f] to-[#d4527a] p-4 text-white shadow-lg ring-1 ring-white/10 transition hover:brightness-110"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20">
                <FiGift className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">
                  Refer &amp; Earn · রেফার করে আয় করুন
                </span>
                <span className="block text-[13px] text-white">
                  Friends get 5% off, you get 5% in points
                </span>
              </span>
              <HiOutlineArrowRight className="h-4 w-4 shrink-0 transition group-hover:translate-x-1" />
            </Link>

            {contact.socials.length ? (
              <div className="mt-6 flex items-center gap-3">
                {contact.socials.map(({ network, href, label }) => {
                  const Icon = SOCIAL_ICONS[network];
                  return (
                    <a
                      key={network}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Bongoboti on ${label}`}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.06] text-[#e6cdd3] ring-1 ring-white/10 transition-all duration-200 hover:bg-tertiary hover:text-[#2c1017] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
                    >
                      <Icon className="h-[18px] w-[18px]" />
                    </a>
                  );
                })}
              </div>
            ) : null}
          </div>

          {/* Shop */}
          <nav className="lg:col-span-2" aria-label="Shop">
            <ColumnHeading>Shop</ColumnHeading>
            <ul className="m-0 mt-4 list-none space-y-2.5">
              {shopLinks.map((l) => (
                <FooterLink key={l.label} {...l} />
              ))}
            </ul>
          </nav>

          {/* Help */}
          <nav className="lg:col-span-3" aria-label="Customer service">
            <ColumnHeading>Customer care</ColumnHeading>
            <ul className="m-0 mt-4 list-none space-y-2.5">
              {helpLinks.map((l) => (
                <FooterLink key={l.label} {...l} />
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div className="lg:col-span-3">
            <ColumnHeading>Get in touch</ColumnHeading>
            <ul className="m-0 mt-4 list-none space-y-3">
              {contact.phone ? (
                <li>
                  <a
                    href={contact.phoneHref}
                    className="flex items-center gap-3 text-sm text-[#f1cfd8] transition-colors hover:text-tertiary"
                  >
                    <BiPhone className="h-5 w-5 shrink-0 text-tertiary" />
                    {contact.phoneDisplay}
                  </a>
                </li>
              ) : null}
              {contact.email ? (
                <li>
                  <a
                    href={contact.emailHref}
                    className="flex items-center gap-3 break-all text-sm text-[#f1cfd8] transition-colors hover:text-tertiary"
                  >
                    <MdEmail className="h-5 w-5 shrink-0 text-tertiary" />
                    {contact.email}
                  </a>
                </li>
              ) : null}
              {contact.address ? (
                <li className="flex items-start gap-3 text-sm leading-relaxed text-[#f1cfd8]">
                  <IoLocation className="mt-0.5 h-5 w-5 shrink-0 text-tertiary" />
                  {contact.address}
                </li>
              ) : null}
            </ul>

            {/* Ordering over WhatsApp is a real, working action — unlike a
                newsletter box, which has no endpoint behind it yet. */}
            {whatsapp ? (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-tertiary px-5 py-3 text-sm font-bold text-[#2c1017] shadow-lg shadow-black/20 transition-all duration-200 hover:bg-[#ffeaa0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary focus-visible:ring-offset-2 focus-visible:ring-offset-[#2c1017] sm:w-auto"
              >
                <BsWhatsapp className="h-4 w-4" />
                Order on WhatsApp
              </a>
            ) : null}
          </div>
        </div>
      </div>

      {/* Bottom bar — pb clears the fixed mobile nav in Navbar.tsx */}
      <div className="relative border-t border-white/10">
        <div className="mx-auto flex w-full max-w-[1400px] flex-col items-center justify-between gap-3 px-4 py-5 pb-24 text-center md:flex-row md:px-10 md:pb-5 md:text-left lg:px-16">
          <p className="text-xs text-[#f1cfd8]">
            © {new Date().getFullYear()} Bongoboti. All rights reserved.
          </p>

          <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold text-[#e6cdd3] ring-1 ring-white/10">
            <TbWallet className="h-4 w-4 text-tertiary" />
            Cash on Delivery available
          </span>

          <p className="text-xs text-[#f1cfd8]">
            Developed by{" "}
            <Link
              href="https://www.softs.ai/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-tertiary hover:underline"
            >
              SOFTS.AI
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
