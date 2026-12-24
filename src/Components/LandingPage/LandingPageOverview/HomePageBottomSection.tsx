import { displayFont } from "@/utils/displayFont";
import Link from "next/link";
import { FaCheckCircle, FaClock, FaGift, FaShippingFast } from "react-icons/fa";

const linkClass =
  "text-primary font-medium underline decoration-primary/40 underline-offset-2 transition-colors hover:decoration-primary";
const serviceHighlights = [
  {
    title: "Fastest Delivery",
    description: "We offer fastest delivery all over Bangladesh.",
    icon: FaShippingFast,
  },
  {
    title: "24/7 Support",
    description:
      "We offer 24/7 service, so you can get the help you need when you need it.",
    icon: FaClock,
  },
  {
    title: "Authenticity",
    description:
      "Our products are genuine and guaranteed to be 100% authentic.",
    icon: FaCheckCircle,
  },
  {
    title: "Free Gift",
    description: "We reward our customers with free gifts for their loyalty.",
    icon: FaGift,
  },
] as const;
const HomePageBottomSection = () => {
  return (
    <>
      <section className="mt-16 w-full px-2 pb-16 text-[#4a3d41] sm:px-6 md:px-6 lg:px-20 xl:px-28 2xl:px-32">
        {/* ───── Hero heading ───── */}
        <div className="mb-10 text-center">
          <h1
            className={`${displayFont.className} mx-auto max-w-5xl text-[28px] font-medium leading-tight tracking-[-0.01em] text-[#5f0e27] [text-wrap:balance] md:text-[40px] lg:text-[48px]`}
          >
            Buy authentic Dhakai, Tangail &amp; Benarasi sarees in Bangladesh
          </h1>
          <h2 className="mt-4 text-lg font-medium text-[#6b5a5f] md:text-xl">
            Handloom sarees for weddings, Eid, Puja and everyday elegance
          </h2>
        </div>

        {/* ───── Intro paragraphs ───── */}
        <div className="space-y-4 text-base leading-relaxed md:text-lg">
          <p>
            If you are looking for{" "}
            <strong>authentic handloom sarees in Bangladesh</strong>,{" "}
            <Link href="/" className={linkClass}>
              Bongoboti
            </Link>{" "}
            is your trusted online saree shop. We bring carefully selected
            sarees from the weavers of Dhaka, Tangail and Varanasi so you can
            wear a piece of Bengal&apos;s weaving heritage on your most
            important days.
          </p>

          <p>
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

        {/* ───── Weaves section ───── */}
        <div className="mt-12">
          <h2
            className={`${displayFont.className} mb-4 text-2xl font-medium leading-snug text-[#5f0e27] md:text-[32px]`}
          >
            Authentic sarees from Bengal&apos;s finest weaves
          </h2>

          <div className="space-y-4 text-base leading-relaxed md:text-lg">
            <p>
              At Bongoboti, every saree is selected for genuine weave, fabric
              quality and finish. Our collection includes{" "}
              <Link href="/origin/dhakai" className={linkClass}>
                Dhakai Jamdani
              </Link>
              ,{" "}
              <Link href="/origin/tangail" className={linkClass}>
                Tangail sarees
              </Link>{" "}
              and{" "}
              <Link href="/origin/benarasi" className={linkClass}>
                Benarasi sarees
              </Link>
              , in silk, cotton, katan, muslin and georgette.
            </p>

            <p>
              Whether you are shopping for a bridal saree, an Eid outfit, a Puja
              look, a party saree or a light cotton for daily wear, you will
              find something that suits the occasion. Each product page lists
              the fabric, weave and care details so you know exactly what you
              are buying.
            </p>
          </div>

          {/* ── Weave cards ── */}
          <h3 className="mb-4 mt-8 text-lg font-semibold text-[#2b1016]">
            Popular collections
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                label: "Dhakai Jamdani sarees",
                desc: "Fine muslin with woven motifs",
                href: "/origin/dhakai",
              },
              {
                label: "Tangail sarees",
                desc: "Soft cotton & silk, bold borders",
                href: "/origin/tangail",
              },
              {
                label: "Benarasi sarees",
                desc: "Rich katan with zari work",
                href: "/origin/benarasi",
              },
              {
                label: "Wedding sarees",
                desc: "Bridal and festive favourites",
                href: "/products?occasion=Wedding",
              },
              {
                label: "Eid & Puja sarees",
                desc: "Festive colours and finishes",
                href: "/products?occasion=Eid",
              },
              {
                label: "Daily wear sarees",
                desc: "Light, breathable and easy to care for",
                href: "/products?occasion=Daily%20Wear",
              },
            ].map((cat) => (
              <Link
                key={cat.href}
                href={cat.href}
                className="group flex items-center gap-3 rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm transition-all hover:border-primary/30 hover:shadow-md"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-lg text-primary transition-colors group-hover:bg-primary/20">
                  ✦
                </span>
                <span>
                  <span className="block text-base font-semibold text-[#2b1016] group-hover:text-primary">
                    {cat.label}
                  </span>
                  <span className="block text-sm text-[#6b5a5f]">
                    {cat.desc}
                  </span>
                </span>
              </Link>
            ))}
          </div>

          <p className="mt-6 text-base leading-relaxed text-[#4a3d41] md:text-lg">
            These carefully curated sarees make it easy to find the right drape
            for every celebration.
          </p>
        </div>

        {/* ───── Why Choose Bongoboti ───── */}
        <div className="mt-12">
          <h2
            className={`${displayFont.className} mb-6 text-2xl font-medium leading-snug text-[#5f0e27] md:text-[32px]`}
          >
            Why choose Bongoboti for sarees in Bangladesh
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              {
                title: "100% authentic handloom sarees",
                text: "Bongoboti offers genuine Dhakai, Tangail and Benarasi sarees sourced directly from trusted weavers and sellers.",
              },
              {
                title: "A wide range of weaves and fabrics",
                text: (
                  <>
                    Explore{" "}
                    <Link href="/origin/dhakai" className={linkClass}>
                      Dhakai
                    </Link>
                    ,{" "}
                    <Link href="/origin/tangail" className={linkClass}>
                      Tangail
                    </Link>{" "}
                    and{" "}
                    <Link href="/origin/benarasi" className={linkClass}>
                      Benarasi
                    </Link>{" "}
                    sarees in silk, cotton, katan, muslin and georgette.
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
                    , occasion, fabric or weave, making it easier to find the
                    perfect saree.
                  </>
                ),
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-[#f0dfe3] bg-white p-5 last:md:col-span-2"
              >
                <h3 className="mb-2 text-lg font-semibold text-[#2b1016]">
                  {item.title}
                </h3>
                <p className="text-base leading-relaxed text-[#4a3d41]">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ───── How to choose ───── */}
        <div className="mt-12">
          <h2
            className={`${displayFont.className} mb-4 text-2xl font-medium leading-snug text-[#5f0e27] md:text-[32px]`}
          >
            How to choose your perfect saree
          </h2>
          <p className="mb-6 text-base leading-relaxed md:text-lg">
            Choosing a saree is easier when you decide in a few simple steps. At
            Bongoboti, you can follow this order:
          </p>

          <ol className="space-y-3">
            {[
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
                    <Link href="/origin/dhakai" className={linkClass}>
                      Dhakai Jamdani
                    </Link>
                    ,{" "}
                    <Link href="/origin/tangail" className={linkClass}>
                      Tangail
                    </Link>{" "}
                    or{" "}
                    <Link href="/origin/benarasi" className={linkClass}>
                      Benarasi
                    </Link>
                    .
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
            ].map((item, i) => (
              <li key={item.step} className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                  {i + 1}
                </span>
                <p className="pt-1 text-base leading-relaxed md:text-lg">
                  <strong className="font-semibold text-[#2b1016]">
                    {item.step}.
                  </strong>{" "}
                  {item.text}
                </p>
              </li>
            ))}
          </ol>

          <p className="mt-6 text-base leading-relaxed text-[#4a3d41] md:text-lg">
            Following these steps helps you choose a saree you will enjoy
            wearing for years.
          </p>
        </div>

        {/* ───── Closing CTA ───── */}
        <div className="mt-12 rounded-2xl bg-gradient-to-br from-primary/5 via-white to-primary/10 p-6 text-center md:p-10">
          <h2
            className={`${displayFont.className} mb-3 text-2xl font-medium leading-snug text-[#5f0e27] md:text-[32px]`}
          >
            Your trusted saree shop in Bangladesh
          </h2>
          <div className="mx-auto max-w-3xl space-y-4 text-base leading-relaxed text-[#4a3d41] md:text-lg">
            <p>
              At Bongoboti, we believe everyone deserves access to genuine,
              beautifully woven sarees. Our goal is to bring Bangladesh&apos;s
              weaving tradition to your doorstep while ensuring quality and
              reliability.
            </p>
            <p>
              Explore the{" "}
              <Link href="/products" className={linkClass}>
                latest saree collection
              </Link>{" "}
              today and find the saree that tells your story.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/products"
              className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:shadow-lg"
            >
              Shop all sarees
            </Link>
            <Link
              href="/categories"
              className="rounded-full border border-primary px-6 py-2.5 text-sm font-semibold text-primary transition-all hover:bg-primary/5"
            >
              Browse categories
            </Link>
            <Link
              href="/origin/dhakai"
              className="rounded-full border border-primary px-6 py-2.5 text-sm font-semibold text-primary transition-all hover:bg-primary/5"
            >
              See Dhakai Jamdani
            </Link>
          </div>
        </div>
      </section>
      {/* <section className="mb-[-10px] mt-12 bg-[#0C1E32] px-4 pt-10 lg:px-20 xl:px-28">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4 xl:gap-0">
          {serviceHighlights.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className={`flex flex-col items-center px-6 py-4 text-center text-white xl:px-8 ${
                  index !== serviceHighlights.length - 1
                    ? "xl:border-white/15 xl:border-r"
                    : ""
                }`}
              >
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-white/10">
                  <Icon className="text-3xl text-[#F4C16D]" />
                </div>
                <h3 className="text-xl font-semibold">{item.title}</h3>
                <p className="mt-3 max-w-[260px] text-sm leading-6 text-white/80">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section> */}
    </>
  );
};

export default HomePageBottomSection;
