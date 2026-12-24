import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { valuePath } from "@/services/attributeServices";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import Link from "next/link";
import { ReactNode } from "react";
import { getSarees } from "../Showcases/getSarees";
import SectionHeader from "../Showcases/SectionHeader";
import { RingLink } from "../Showcases/shared";
import { titleClass } from "../Showcases/titleClass";

/** The weaves are values of the admin's "region" attribute. */
const weaveHref = (weave: string) => valuePath("region", weave);

const linkClass =
  "font-medium text-[#8a1538] underline decoration-[#d9b26a] decoration-2 underline-offset-4 transition-colors hover:decoration-[#8a1538]";
const bodyClass = "m-0 text-base leading-relaxed text-[#4a3d41] lg:text-lg";
const sideClass = "px-4 sm:px-6 lg:px-10 xl:px-16";

const Dhakai = ({ children = "Dhakai" }: { children?: ReactNode }) => (
  <Link href={weaveHref("dhakai")} className={linkClass}>
    {children}
  </Link>
);
const Tangail = ({ children = "Tangail" }: { children?: ReactNode }) => (
  <Link href={weaveHref("tangail")} className={linkClass}>
    {children}
  </Link>
);
const Benarasi = ({ children = "Benarasi" }: { children?: ReactNode }) => (
  <Link href={weaveHref("benarasi")} className={linkClass}>
    {children}
  </Link>
);

/** `saree` is the photo that shows the weave best; without it, the first one. */
const WEAVES = [
  {
    region: "dhakai",
    saree: "black-pink-jamdani-saree",
    label: "Dhakai Jamdani sarees",
    desc: "Fine muslin with woven motifs",
    href: weaveHref("dhakai"),
  },
  {
    region: "tangail",
    saree: "white-orange-tangail-saree",
    // She stands far off in this photo; drawn closer to match the others.
    photoClass:
      "origin-[48%_100%] scale-[1.45] object-[50%_60%] max-sm:object-[50%_48%]",
    label: "Tangail sarees",
    desc: "Soft cotton & silk, bold borders",
    href: weaveHref("tangail"),
  },
  {
    region: "benarasi",
    saree: "mint-green-katan-banarasi-silk-saree",
    label: "Benarasi sarees",
    desc: "Rich katan with zari work",
    href: weaveHref("benarasi"),
  },
];

/** Stands beside "Why choose Bongoboti"; one of the Benarasi sarees. */
const WHY_SAREE = "red-pink-bridal-banarasi-saree";

const OCCASIONS = [
  {
    label: "Wedding sarees",
    desc: "Bridal and festive favourites",
    href: valuePath("occasion", "wedding"),
  },
  {
    label: "Eid & Puja sarees",
    desc: "Festive colours and finishes",
    href: valuePath("occasion", "eid"),
  },
  {
    label: "Daily wear sarees",
    desc: "Light, breathable and easy to care for",
    href: valuePath("occasion", "daily-wear"),
  },
];

const REASONS: { title: string; text: ReactNode }[] = [
  {
    title: "100% authentic handloom sarees",
    text: "Bongoboti offers genuine Dhakai, Tangail and Benarasi sarees sourced directly from trusted weavers and sellers.",
  },
  {
    title: "A wide range of weaves and fabrics",
    text: (
      <>
        Explore <Dhakai />, <Tangail /> and <Benarasi /> sarees in silk, cotton,
        katan, muslin and georgette.
      </>
    ),
  },
  {
    title: "Delivery across Bangladesh",
    text: "Customers from Dhaka, Chattogram, Sylhet, Rajshahi, Khulna and other cities can easily order their favourite sarees online.",
  },
  {
    title: "Fair prices and festive offers",
    text: (
      <>
        Bongoboti regularly offers{" "}
        <Link href="/offers" className={linkClass}>
          discounts and special deals
        </Link>{" "}
        around Eid, Puja and the wedding season.
      </>
    ),
  },
  {
    title: "Easy online shopping",
    text: (
      <>
        Browse sarees by{" "}
        <Link href="/categories" className={linkClass}>
          category
        </Link>
        , occasion, fabric or weave, making it easier to find the perfect saree.
      </>
    ),
  },
];

const CHOOSING: { step: string; text: ReactNode }[] = [
  {
    step: "Pick the occasion",
    text: "Wedding, Eid, Puja, party or daily wear decides how rich the saree should look.",
  },
  {
    step: "Choose the fabric",
    text: "Silk and katan for grandeur, cotton and muslin for comfort in the heat.",
  },
  {
    step: "Select the weave",
    text: (
      <>
        <Dhakai>Dhakai Jamdani</Dhakai>, <Tangail /> or <Benarasi />.
      </>
    ),
  },
  {
    step: "Match the colour",
    text: "Check the product photos; shades may look slightly different on different screens.",
  },
  {
    step: "Check the care details",
    text: "Each product page lists how to wash or dry-clean and store your saree.",
  },
];

/**
 * Everything on the homepage between the showcases and the footer: what the
 * shop sells and why, in words that search engines read too.
 */
const HomePageBottomSection = async () => {
  const lists = await Promise.all(
    WEAVES.map((weave) => getSarees("region", weave.region)),
  );
  const photos = WEAVES.map(
    (weave, index) =>
      (lists[index].find((s) => s.slug === weave.saree) ?? lists[index][0])
        ?.mainImageUrl,
  );
  const whyPhoto = lists.flat().find((s) => s.slug === WHY_SAREE)?.mainImageUrl;

  return (
    <>
      {/* What the shop is */}
      <section
        className={`grid gap-6 bg-white py-10 lg:grid-cols-[5fr_6fr] lg:gap-16 lg:py-20 xl:gap-24 ${sideClass}`}
      >
        <div>
          <h1 className={`${titleClass} text-[#5f0e27]`}>
            Buy authentic Dhakai, Tangail &amp; Benarasi sarees in Bangladesh
          </h1>
          <span
            aria-hidden
            className="mt-5 block h-[2px] w-28 bg-[linear-gradient(to_right,#c9973f,#f3d9a4)] lg:mt-8 lg:w-44"
          />
        </div>
        <div className="space-y-4 lg:space-y-6 lg:pt-2">
          <h2
            className={`${displayFont.className} m-0 text-[21px] font-medium leading-snug text-[#8a1538] [text-wrap:balance] lg:text-[clamp(26px,2.1vw,34px)]`}
          >
            Handloom sarees for weddings, Eid, Puja and everyday elegance
          </h2>
          <p className={bodyClass}>
            If you are looking for{" "}
            <strong className="font-semibold text-[#2b1016]">
              authentic handloom sarees in Bangladesh
            </strong>
            ,{" "}
            <Link href="/" className={linkClass}>
              Bongoboti
            </Link>{" "}
            is your trusted online saree shop. We bring carefully selected
            sarees from the weavers of Dhaka, Tangail and Varanasi so you can
            wear a piece of Bengal&apos;s weaving heritage on your most
            important days.
          </p>
          <p className={bodyClass}>
            The Dhakai Jamdani, a muslin weave recognised by UNESCO, the soft
            and colourful Tangail cotton and silk, and the rich Benarasi katan
            with gold-toned zari are loved across Bangladesh for their
            craftsmanship. At Bongoboti, you can explore a{" "}
            <Link href="/products" className={linkClass}>
              wide range of authentic sarees
            </Link>{" "}
            and order with confidence from anywhere in the country.
          </p>
        </div>
      </section>

      {/* The three weaves */}
      <section
        aria-labelledby="weaves-heading"
        className={`bg-white pb-10 lg:pb-16 ${sideClass}`}
      >
        <SectionHeader
          id="weaves-heading"
          title="Authentic sarees from Bengal's finest weaves"
          titleClassName="!shrink"
          link={{ href: "/products", label: "See all sarees", short: true }}
        />
        <div className="mt-3 grid gap-4 lg:mt-5 lg:grid-cols-2 lg:gap-16 xl:gap-24">
          <p className={bodyClass}>
            At Bongoboti, every saree is selected for genuine weave, fabric
            quality and finish. Our collection includes{" "}
            <Dhakai>Dhakai Jamdani</Dhakai>, <Tangail>Tangail sarees</Tangail>{" "}
            and <Benarasi>Benarasi sarees</Benarasi>, in silk, cotton, katan,
            muslin and georgette.
          </p>
          <p className={bodyClass}>
            Whether you are shopping for a bridal saree, an Eid outfit, a Puja
            look, a party saree or a light cotton for daily wear, you will find
            something that suits the occasion. Each product page lists the
            fabric, weave and care details so you know exactly what you are
            buying.
          </p>
        </div>

        <h3 className="sr-only">Popular collections</h3>
        <ul className="m-0 mt-6 grid list-none gap-3 p-0 sm:grid-cols-3 sm:gap-5 lg:mt-10 lg:gap-6 xl:gap-8">
          {WEAVES.map((weave, index) => (
            <li key={weave.href} className="m-0">
              <Link
                href={weave.href}
                className="group relative block aspect-[5/4] overflow-hidden rounded-2xl bg-[#5f0e27] text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a1538] sm:aspect-[4/5]"
              >
                {photos[index] ? (
                  <span className="absolute inset-0 transition-transform duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.04]">
                    <Image
                      src={generateProductImage(photos[index])}
                      alt=""
                      fill
                      sizes="(min-width: 640px) 46vw, 145vw"
                      className={`object-cover ${
                        weave.photoClass ?? "object-[50%_25%]"
                      }`}
                    />
                  </span>
                ) : null}
                <span className="absolute inset-x-0 bottom-0 block bg-[linear-gradient(to_top,rgba(43,8,20,0.9),rgba(43,8,20,0.6)_50%,transparent)] px-5 pb-5 pt-20 lg:px-7 lg:pb-7 lg:pt-28">
                  <span
                    className={`${displayFont.className} block text-[26px] font-medium leading-tight lg:text-[clamp(28px,2.4vw,40px)]`}
                  >
                    {weave.label}
                  </span>
                  <span className="mt-1.5 block text-base text-[#f8ecef] lg:text-lg">
                    {weave.desc}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <ul className="m-0 mt-6 grid list-none p-0 sm:grid-cols-3 sm:gap-5 lg:mt-10 lg:gap-6 xl:gap-8">
          {OCCASIONS.map((item) => (
            <li
              key={item.href}
              className="m-0 border-0 border-t border-solid border-[#e6cfa3]"
            >
              <Link
                href={item.href}
                className="group block py-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a1538] lg:py-6"
              >
                <span
                  className={`${displayFont.className} block text-[22px] font-medium leading-tight text-[#5f0e27] decoration-[#d9b26a] decoration-2 underline-offset-8 group-hover:underline lg:text-[clamp(24px,1.9vw,32px)]`}
                >
                  {item.label}
                </span>
                <span className="mt-1.5 block text-base text-[#4a3d41] lg:mt-2 lg:text-lg">
                  {item.desc}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className={`${bodyClass} mt-3 lg:mt-4`}>
          These carefully curated sarees make it easy to find the right drape
          for every celebration.
        </p>
      </section>

      {/* Why this shop: the mirror image of "From your order to your door" */}
      <section
        aria-labelledby="why-heading"
        className={`bg-[#fbf4f5] ${
          whyPhoto ? "lg:grid lg:grid-cols-[7fr_5fr]" : ""
        }`}
      >
        <div className="px-4 py-10 sm:px-6 lg:px-10 lg:py-16 xl:px-16 xl:py-20">
          <h2 id="why-heading" className={`${titleClass} text-[#5f0e27]`}>
            Why choose Bongoboti for sarees in Bangladesh
          </h2>
          <ul className="m-0 mt-3 list-none p-0 lg:mt-6">
            {REASONS.map((reason, index) => (
              <li
                key={reason.title}
                className={`m-0 grid gap-y-1.5 py-5 xl:grid-cols-[5fr_6fr] xl:gap-x-12 xl:py-7 ${
                  index ? "border-0 border-t border-solid border-[#e6cfa3]" : ""
                }`}
              >
                <h3
                  className={`${displayFont.className} m-0 text-[22px] font-medium leading-tight text-[#2b1016] [text-wrap:balance] lg:text-[clamp(24px,1.9vw,32px)]`}
                >
                  {reason.title}
                </h3>
                <p className={bodyClass}>{reason.text}</p>
              </li>
            ))}
          </ul>
        </div>
        {whyPhoto ? (
          <div className="relative aspect-square overflow-hidden bg-[#f3dfe4] sm:aspect-[16/10] lg:aspect-auto">
            <Image
              src={generateProductImage(whyPhoto)}
              alt=""
              fill
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="object-cover object-[50%_30%]"
            />
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-[3px] bg-[linear-gradient(to_right,#c9973f,#f3d9a4,#c9973f)] lg:inset-x-auto lg:inset-y-0 lg:left-0 lg:h-auto lg:w-[3px] lg:bg-[linear-gradient(to_bottom,#c9973f,#f3d9a4,#c9973f)]"
            />
          </div>
        ) : null}
      </section>

      {/* How to choose */}
      <section
        aria-labelledby="choose-heading"
        className={`bg-white py-10 lg:py-20 ${sideClass}`}
      >
        <SectionHeader
          id="choose-heading"
          title="How to choose your perfect saree"
          titleClassName="max-lg:shrink"
          text="Choosing a saree is easier when you decide in a few simple steps. At Bongoboti, you can follow this order:"
        />
        <ol className="m-0 mt-6 grid list-none gap-y-6 p-0 lg:mt-12 lg:grid-cols-5 lg:gap-x-8 xl:gap-x-12">
          {CHOOSING.map((item, index) => (
            <li key={item.step} className="m-0 flex gap-5 lg:block">
              <span
                aria-hidden
                className={`${displayFont.className} w-9 shrink-0 text-[44px] font-medium leading-none text-[#b07d24] lg:block lg:w-auto lg:text-[clamp(64px,5.6vw,92px)]`}
              >
                {index + 1}
              </span>
              <div>
                <h3
                  className={`${displayFont.className} m-0 text-[22px] font-medium leading-tight text-[#2b1016] lg:mt-5 lg:text-[clamp(22px,1.7vw,29px)]`}
                >
                  {item.step}
                </h3>
                <p className={`${bodyClass} mt-1.5 lg:mt-2.5`}>{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className={`${bodyClass} mt-6 lg:mt-10`}>
          Following these steps helps you choose a saree you will enjoy wearing
          for years.
        </p>
      </section>

      {/* Last word before the footer; `-mb-2` closes the layout's gap to it. */}
      <section
        aria-labelledby="closing-heading"
        className="-mb-2 bg-[#4d0a1f] text-white lg:grid lg:min-h-[clamp(520px,38vw,740px)] lg:grid-cols-[7fr_5fr]"
      >
        <div className="flex flex-col justify-center bg-[radial-gradient(110%_130%_at_0%_0%,#7a1232,#5f0e27_45%,#4d0a1f)] px-4 py-12 sm:px-6 lg:px-10 lg:py-16 xl:pl-16 xl:pr-10">
          <h2 id="closing-heading" className={`${titleClass} text-white`}>
            Your trusted saree shop in Bangladesh
          </h2>
          <div className="mt-4 max-w-[38em] space-y-4 text-base leading-relaxed text-[#f3e3e7] lg:mt-6 lg:text-lg">
            <p className="m-0">
              At Bongoboti, we believe everyone deserves access to genuine,
              beautifully woven sarees. Our goal is to bring Bangladesh&apos;s
              weaving tradition to your doorstep while ensuring quality and
              reliability.
            </p>
            <p className="m-0">
              Explore the{" "}
              <Link
                href="/products"
                className="font-medium text-[#f3d9a4] underline decoration-[#d9b26a] underline-offset-4 hover:text-white"
              >
                latest saree collection
              </Link>{" "}
              today and find the saree that tells your story.
            </p>
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-3 lg:mt-10">
            <Link
              href="/products"
              className="inline-flex min-h-[52px] items-center rounded-full bg-[#f3d9a4] px-8 text-lg font-semibold text-[#4d0a1f] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Shop all sarees
            </Link>
            <RingLink dark href="/categories">
              Browse categories
            </RingLink>
            <RingLink dark href={weaveHref("dhakai")}>
              See Dhakai Jamdani
            </RingLink>
          </div>
        </div>
        {/* The right part of the film's still, without its side panels. */}
        <div className="relative aspect-[5/4] overflow-hidden max-lg:hidden lg:aspect-auto">
          <Image
            src="/video/saree-hero-desktop-v1.webp"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-right"
          />
        </div>
      </section>
    </>
  );
};

export default HomePageBottomSection;
