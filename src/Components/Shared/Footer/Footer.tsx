import { ROUTES } from "@/Routes";
import { valuePath } from "@/services/attributeServices";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import { BsInstagram, BsWhatsapp, BsYoutube } from "react-icons/bs";
import { FaFacebook, FaLinkedin, FaTiktok, FaTwitter } from "react-icons/fa";
import { getContactInfo } from "@/services/shopSettings";
import { SocialNetwork, whatsappHref } from "@/utils/contactInfo";
import type { IconType } from "react-icons";
import ReferBand from "./ReferBand";
import logo from "../../../dummyImages/logo-white.png";

const shopLinks = [
  { label: "Dhakai Jamdani", href: valuePath("region", "dhakai") },
  { label: "Tangail", href: valuePath("region", "tangail") },
  { label: "Benarasi", href: valuePath("region", "benarasi") },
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
const LINK = `${LINE} decoration-[#d9b26a] underline-offset-[6px] transition-colors hover:text-[#f3d9a4] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f3d9a4]`;
const HEADING = `${displayFont.className} m-0 mb-3 text-[22px] font-medium leading-tight text-[#f3d9a4] lg:mb-6 lg:text-[25px]`;

const LinkColumn = ({
  title,
  label,
  links,
}: {
  title: string;
  label: string;
  links: { label: string; href: string }[];
}) => (
  <nav aria-label={label}>
    <h3 className={HEADING}>{title}</h3>
    <ul className="m-0 list-none p-0">
      {links.map((link) => (
        <li key={link.label} className="m-0">
          <Link href={link.href} className={LINK}>
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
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
    <>
      <ReferBand />
      <footer className="bg-[#4d0a1f] px-4 text-base text-[#f5e6ea] sm:px-6 lg:px-10 lg:text-[17px] xl:px-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-11 py-14 sm:grid-cols-3 lg:grid-cols-[1.45fr_1fr_1fr_1.1fr] lg:gap-x-12 lg:py-24 xl:gap-x-20">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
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
            <p className="m-0 mt-6 max-w-[36em] leading-[1.75] lg:mt-9 lg:max-w-[23em]">
              Authentic Dhakai Jamdani, Tangail and Benarasi sarees for
              weddings, festivals and every day. Handpicked fabrics, honest
              details, delivered across Bangladesh.
            </p>
          </div>

          <LinkColumn title="Shop" label="Shop" links={shopLinks} />
          <LinkColumn
            title="Customer care"
            label="Customer service"
            links={helpLinks}
          />

          <div className="col-span-2 sm:col-span-1">
            <h3 className={HEADING}>Get in touch</h3>
            {contact.phone ? (
              <a href={contact.phoneHref} className={LINK}>
                {contact.phoneDisplay}
              </a>
            ) : null}
            {contact.email ? (
              <a href={contact.emailHref} className={`${LINK} break-all`}>
                {contact.email}
              </a>
            ) : null}
            {contact.address ? (
              <p className={`${LINE} m-0`}>{contact.address}</p>
            ) : null}
            {/* Ordering over WhatsApp is a real, working action — unlike a
                newsletter box, which has no endpoint behind it yet. */}
            {whatsapp ? (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className={`${LINK} !flex items-center gap-2.5`}
              >
                <BsWhatsapp
                  aria-hidden
                  className="h-[19px] w-[19px] text-[#d9b26a]"
                />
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
                  className={`${LINK} !flex items-center gap-2.5`}
                >
                  <Icon
                    aria-hidden
                    className="h-[19px] w-[19px] text-[#d9b26a]"
                  />
                  {label}
                </a>
              );
            })}
          </div>
        </div>

        {/* pb clears the fixed mobile nav in StoreHeader.tsx */}
        <div className="flex flex-col gap-1 border-0 border-t border-solid border-[rgba(217,178,106,0.35)] pb-28 pt-6 md:flex-row md:justify-between md:pb-8 md:pt-8">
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
