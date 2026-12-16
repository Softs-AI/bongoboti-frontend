import type { ShopSettings } from "@/Types/public-types";

/**
 * The shop's contact details and social links, as set in
 * admin → Shop Settings, ready to render.
 *
 * Build it with `contactFrom(settings)`: on the server from
 * `getShopSettings()` (services/shopSettings.ts), in client components with
 * `useContactInfo()` (hooks/useContactInfo.ts). Anything left empty in the
 * admin comes back empty, so callers can simply skip it.
 */
export interface ContactInfo {
  /** As entered, e.g. "+8801642761384". */
  phone: string;
  /** Readable, e.g. "+880 1642-761384". */
  phoneDisplay: string;
  /** `tel:` link, or "" when there is no phone. */
  phoneHref: string;
  email: string;
  /** `mailto:` link, or "". */
  emailHref: string;
  whatsapp: string;
  whatsappDisplay: string;
  /** Digits only, as wa.me wants them ("8801…"). */
  whatsappDigits: string;
  address: string;
  /** Messenger chat link: the admin's own, else built from the Facebook page. */
  messengerHref: string;
  /** Only the networks that have a link set. */
  socials: SocialLink[];
}

export type SocialNetwork =
  | "facebook"
  | "instagram"
  | "youtube"
  | "tiktok"
  | "twitter"
  | "linkedin";

export interface SocialLink {
  network: SocialNetwork;
  label: string;
  href: string;
}

const SOCIAL_LABELS: Record<SocialNetwork, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  youtube: "YouTube",
  tiktok: "TikTok",
  twitter: "X (Twitter)",
  linkedin: "LinkedIn",
};

const clean = (value?: string | null) => (value ?? "").trim();
const digitsOf = (value: string) => value.replace(/\D/g, "");

/**
 * "+8801642761384" / "01642761384" → "+880 1642-761384". Anything that isn't a
 * Bangladeshi mobile number is shown as entered.
 */
export const formatPhone = (value: string) => {
  const digits = digitsOf(value);
  const local = digits.startsWith("880") ? digits.slice(3) : digits.replace(/^0/, "");
  if (/^1\d{9}$/.test(local)) {
    return `+880 ${local.slice(0, 4)}-${local.slice(4)}`;
  }
  return value;
};

/** wa.me wants the full international number, digits only. */
const toWhatsAppDigits = (value: string) => {
  const digits = digitsOf(value);
  if (/^01\d{9}$/.test(digits)) return `88${digits}`;
  return digits;
};

/** facebook.com/bongoboti.official → m.me/bongoboti.official */
const messengerFromFacebook = (facebook: string) => {
  try {
    const url = new URL(facebook);
    if (!/(^|\.)facebook\.com$/.test(url.hostname)) return "";
    const page = url.pathname.split("/").filter(Boolean)[0];
    if (!page || page === "profile.php") return "";
    return `https://m.me/${page}`;
  } catch {
    return "";
  }
};

export const contactFrom = (
  settings?: Partial<ShopSettings> | null,
): ContactInfo => {
  const phone = clean(settings?.phoneNumber);
  const email = clean(settings?.email);
  const whatsapp = clean(settings?.whatsAppNumber);
  const facebook = clean(settings?.facebook);

  const socials = (Object.keys(SOCIAL_LABELS) as SocialNetwork[])
    .map((network) => ({
      network,
      label: SOCIAL_LABELS[network],
      href: clean(settings?.[network]),
    }))
    .filter((social) => social.href);

  return {
    phone,
    phoneDisplay: phone ? formatPhone(phone) : "",
    phoneHref: phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : "",
    email,
    emailHref: email ? `mailto:${email}` : "",
    whatsapp,
    whatsappDisplay: whatsapp ? formatPhone(whatsapp) : "",
    whatsappDigits: whatsapp ? toWhatsAppDigits(whatsapp) : "",
    address: clean(settings?.address),
    messengerHref: clean(settings?.messenger) || messengerFromFacebook(facebook),
    socials,
  };
};

/** A wa.me link, optionally with a message typed in for the customer. */
export const whatsappHref = (contact: ContactInfo, text?: string) =>
  contact.whatsappDigits
    ? `https://wa.me/${contact.whatsappDigits}${text ? `?text=${encodeURIComponent(text)}` : ""}`
    : "";
