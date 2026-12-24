import { ROUTES } from "@/Routes";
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

/** The homepage's side margins, so that the footer lines up with it. */
const SIDES = "px-4 sm:px-6 lg:px-10 xl:px-16";
const RULE = "border-0 border-solid border-[rgba(217,178,106,0.3)]";
const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3d9a4]";
const LINK = `text-[#f3e3e7] decoration-[#d9b26a] underline-offset-[6px] transition-colors hover:text-[#f3d9a4] hover:underline ${FOCUS}`;

const ColumnHeading = ({ children }: { children: React.ReactNode }) => (
  <h3
    className={`${displayFont.className} m-0 text-[22px] font-medium leading-tight text-[#f3d9a4] lg:text-[26px]`}
  >
    {children}
  </h3>
);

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
    <ColumnHeading>{title}</ColumnHeading>
    <ul className="m-0 mt-3 list-none p-0 lg:mt-5">
      {links.map((link) => (
        <li key={link.label} className="m-0">
          <Link
            href={link.href}
            className={`inline-block py-2 text-base leading-6 lg:py-[7px] lg:text-[17px] ${LINK}`}
          >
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
      <footer className="bg-[linear-gradient(to_bottom,#4d0a1f,#35060f)] text-[#f3e3e7]">
        <div
          aria-hidden
          className="h-[3px] bg-[linear-gradient(to_right,#c9973f,#f3d9a4,#c9973f)]"
        />

        {/* Main columns */}
        <div
          className={`grid grid-cols-2 gap-x-6 gap-y-10 py-10 lg:grid-cols-[4fr_2fr_2.4fr_3.4fr] lg:gap-x-10 lg:py-16 xl:gap-x-16 ${SIDES}`}
        >
          <div className="col-span-2 lg:col-span-1">
            <Link
              href={ROUTES.HOME}
              aria-label="Bongoboti home"
              className={`inline-block ${FOCUS}`}
            >
              <Image
                src={logo}
                alt="Bongoboti — Sarees in Bangladesh"
                height={100}
                width={100}
                sizes="380px"
                className="h-[76px] w-auto lg:h-[96px]"
              />
            </Link>
            <p className="m-0 mt-5 max-w-[26em] text-base leading-relaxed lg:mt-6 lg:text-[17px]">
              Authentic Dhakai Jamdani, Tangail and Benarasi sarees for
              weddings, festivals and every day. Handpicked fabrics, honest
              details, delivered across Bangladesh.
            </p>
            {contact.socials.length ? (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {contact.socials.map(({ network, href, label }) => {
                  const Icon = SOCIAL_ICONS[network];
                  return (
                    <a
                      key={network}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Bongoboti on ${label}`}
                      className={`flex h-11 w-11 items-center justify-center rounded-full border border-solid border-[#d9b26a] text-[#f3d9a4] transition-colors duration-300 hover:bg-[#f3d9a4] hover:text-[#4d0a1f] ${FOCUS}`}
                    >
                      <Icon className="h-[18px] w-[18px]" />
                    </a>
                  );
                })}
              </div>
            ) : null}
          </div>

          <LinkColumn title="Shop" label="Shop" links={shopLinks} />
          <LinkColumn
            title="Customer care"
            label="Customer service"
            links={helpLinks}
          />

          <div className="col-span-2 lg:col-span-1">
            <ColumnHeading>Get in touch</ColumnHeading>
            <div className="mt-4 space-y-3 lg:mt-6">
              {contact.phone ? (
                <a
                  href={contact.phoneHref}
                  className={`${displayFont.className} block w-fit text-[28px] font-medium leading-tight text-white decoration-[#d9b26a] decoration-2 underline-offset-8 transition-colors hover:text-[#f3d9a4] hover:underline lg:text-[clamp(26px,2vw,34px)] ${FOCUS}`}
                >
                  {contact.phoneDisplay}
                </a>
              ) : null}
              {contact.email ? (
                <a
                  href={contact.emailHref}
                  className={`block w-fit break-all py-1 text-base lg:text-[17px] ${LINK}`}
                >
                  {contact.email}
                </a>
              ) : null}
              {contact.address ? (
                <p className="m-0 text-base leading-relaxed lg:text-[17px]">
                  {contact.address}
                </p>
              ) : null}
            </div>
            {/* Ordering over WhatsApp is a real, working action — unlike a
              newsletter box, which has no endpoint behind it yet. */}
            {whatsapp ? (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-6 inline-flex min-h-[52px] w-full items-center justify-center gap-3 whitespace-nowrap rounded-full bg-[#f3d9a4] px-5 text-[17px] font-semibold text-[#4d0a1f] transition-colors hover:bg-white sm:w-auto lg:mt-7 xl:px-8 ${FOCUS}`}
              >
                <BsWhatsapp aria-hidden className="h-5 w-5" />
                Order on WhatsApp
              </a>
            ) : null}
          </div>
        </div>

        {/* Bottom bar — pb clears the fixed mobile nav in Navbar.tsx */}
        <div className={SIDES}>
          <div
            className={`flex flex-col items-center justify-between gap-2 border-t pb-28 pt-5 text-center text-[15px] md:flex-row md:pb-6 md:pt-6 ${RULE}`}
          >
            <p className="m-0">
              © {new Date().getFullYear()} Bongoboti. All rights reserved.
            </p>
            <p className="m-0">
              Developed by{" "}
              <Link
                href="https://www.softs.ai/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#f3d9a4] hover:underline"
              >
                SOFTS.AI
              </Link>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;
