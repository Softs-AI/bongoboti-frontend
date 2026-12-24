import ContactUs from "@/Components/FooterComponents/ContactUs";
import TitleViewer from "@/Components/ReusableComponents/TitleViewer/TitleViewer";
import ShopLayout from "@/Layouts/ShopLayout";
import { Metadata } from "next";
import { BiPhone } from "react-icons/bi";
import { BsClock } from "react-icons/bs";
import { IoLocation } from "react-icons/io5";
import { getContactInfo } from "@/services/shopSettings";
import { whatsappHref } from "@/utils/contactInfo";

export const metadata: Metadata = {
  title: "Contact Us | Bongoboti",
  description:
    "Contact Bongoboti for order support, product guidance, and business inquiries.",
  keywords: [
    "contact Bongoboti",
    "Bongoboti support",
    "customer service Bangladesh",
    "customer help BD",
    "Bongoboti phone number",
    "Bongoboti email",
  ],
  alternates: {
    canonical: "https://bongoboti.com/contact-us",
  },
  authors: [{ name: "Bongoboti" }],
  publisher: "Bongoboti",
  creator: "Bongoboti",
  openGraph: {
    title: "Contact Us | Bongoboti",
    description:
      "Contact Bongoboti for order support, product guidance, and business inquiries.",
    url: "https://bongoboti.com/contact-us",
    images: ["https://bongoboti.com/images/og-image.jpg"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Us | Bongoboti",
    description:
      "Contact Bongoboti for order support, product guidance, and business inquiries.",
    images: ["https://bongoboti.com/images/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot:
      "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  },
};

const ContactUsPage = async () => {
  // Phone, WhatsApp, email and address: admin → Shop Settings.
  const contact = await getContactInfo();
  const whatsapp = whatsappHref(contact);
  const linkClass =
    "font-medium text-gray-900 hover:text-[#8a1538] hover:underline";

  return (
    <ShopLayout>
      <div className="bg-gradient-to-b from-[#fcf3f5] via-white to-[#f5d6de]">
        <section className="px-4 pb-10 pt-6 md:px-8 lg:px-16">
          <div className="mt-4 flex flex-col items-center text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-gray-900 md:text-3xl">
              We’d love to hear from you
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-gray-600 md:text-base">
              Questions about your order, product recommendations, or
              partnership ideas—our team is here to help you, every step of the
              way.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-white/90 p-5 shadow-sm ring-1 ring-[#edb8c5]">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-[#FFE2DC] p-3 text-[#8a1538]">
                  <IoLocation className="text-xl" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-400">
                    Visit us
                  </p>
                  <p className="text-sm font-semibold text-gray-900">
                    Store Location
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm text-gray-700">
                {contact.address || "Dhaka, Bangladesh"}
              </p>
            </div>

            <div className="rounded-2xl bg-white/90 p-5 shadow-sm ring-1 ring-[#edb8c5]">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-[#FFE2DC] p-3 text-[#8a1538]">
                  <BiPhone className="text-xl" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-400">
                    Talk to us
                  </p>
                  <p className="text-sm font-semibold text-gray-900">Contact</p>
                </div>
              </div>
              <div className="mt-3 space-y-1 text-sm text-gray-700">
                {contact.phone ? (
                  <p>
                    <span className="text-gray-400">Phone:</span>{" "}
                    <a href={contact.phoneHref} className={linkClass}>
                      {contact.phoneDisplay}
                    </a>
                  </p>
                ) : null}
                {whatsapp ? (
                  <p>
                    <span className="text-gray-400">WhatsApp:</span>{" "}
                    <a
                      href={whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClass}
                    >
                      {contact.whatsappDisplay}
                    </a>
                  </p>
                ) : null}
                {contact.email ? (
                  <p>
                    <span className="text-gray-400">Email:</span>{" "}
                    <a
                      href={contact.emailHref}
                      className={`${linkClass} break-all`}
                    >
                      {contact.email}
                    </a>
                  </p>
                ) : null}
              </div>
            </div>

            <div className="rounded-2xl bg-white/90 p-5 shadow-sm ring-1 ring-[#edb8c5]">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-[#FFE2DC] p-3 text-[#8a1538]">
                  <BsClock className="text-xl" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-400">
                    When we’re open
                  </p>
                  <p className="text-sm font-semibold text-gray-900">
                    Open Hours
                  </p>
                </div>
              </div>
              <div className="mt-3 space-y-1 text-sm text-gray-700">
                <p>
                  <span className="text-gray-400">Online:</span>{" "}
                  <span className="font-medium text-gray-900">24/7</span>
                </p>
                <p>
                  <span className="text-gray-400">Store:</span>{" "}
                  <span className="font-medium text-gray-900">
                    10:00 AM – 8:00 PM
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <div className="overflow-hidden rounded-2xl bg-white/90 p-3 shadow-sm ring-1 ring-[#edb8c5]">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-900">
                  Find us on the map
                </p>
                <p className="text-[11px] text-gray-500">
                  Tap to open in Google Maps
                </p>
              </div>
              <div className="overflow-hidden rounded-xl">
                <iframe
                  id="gmap_canvas"
                  title="Bongoboti on Google Maps"
                  src={`https://maps.google.com/maps?width=600&height=400&hl=en&q=${encodeURIComponent(
                    contact.address || "Dhaka, Bangladesh",
                  )}&t=&z=14&ie=UTF8&iwloc=B&output=embed`}
                  scrolling="no"
                  className="h-[260px] w-full rounded-xl md:h-[320px]"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-white/90 p-4 shadow-sm ring-1 ring-[#edb8c5]">
              <p className="mb-3 text-sm font-semibold text-gray-900">
                Send us a message
              </p>
              <p className="mb-4 text-xs text-gray-600">
                Share your questions or feedback and our support team will get
                back to you as soon as possible.
              </p>
              <ContactUs />
            </div>
          </div>
        </section>
      </div>
    </ShopLayout>
  );
};

export default ContactUsPage;
