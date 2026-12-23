import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";

const REASONS = [
  "Authentic handloom sarees",
  "Easy navigation and secure online ordering",
  "Fair prices and regular offers",
  "Fast, reliable delivery across Bangladesh",
  "Helpful customer support",
];

/** A jamdani buti, the small woven flower, marking each reason. */
const Buti = () => (
  <svg
    viewBox="0 0 20 20"
    width="18"
    height="18"
    fill="#d9b26a"
    className="mt-[3px] shrink-0"
    aria-hidden
  >
    <path d="M10 0c2 2.6 2 5.4 0 8-2-2.6-2-5.4 0-8ZM10 20c-2-2.6-2-5.4 0-8 2 2.6 2 5.4 0 8ZM0 10c2.6-2 5.4-2 8 0-2.6 2-5.4 2-8 0ZM20 10c-2.6 2-5.4 2-8 0 2.6-2 5.4-2 8 0Z" />
  </svg>
);

/**
 * Closes a listing that has no description of its own: a saree from the list,
 * a few words about the shop, and why to buy here.
 */
const AboutSarees = ({ photo }: { photo?: string }) => (
  <section className="mt-8 grid overflow-hidden rounded-2xl bg-[#fbf4f5] lg:grid-cols-[1.25fr_1fr] min-[1400px]:grid-cols-[320px_1.25fr_1fr]">
    {photo ? (
      <div className="relative hidden min-[1400px]:block">
        <Image
          src={generateProductImage(photo)}
          alt=""
          fill
          sizes="(min-width: 1400px) 320px, 1px"
          className="object-cover object-[50%_30%]"
        />
      </div>
    ) : null}

    <div className="flex flex-col justify-center px-5 py-8 md:px-10 md:py-12 min-[1400px]:px-14">
      <h2
        className={`${displayFont.className} m-0 text-balance text-[26px] font-semibold leading-[1.2] text-[#5f0e27] md:text-[36px]`}
      >
        Discover Authentic Sarees
      </h2>
      <div className="mt-4 max-w-[62ch] space-y-4 text-[15px] leading-7 text-[#4a3d41] md:mt-5 md:text-base md:leading-[1.8]">
        <p className="m-0">
          Welcome to <strong className="font-semibold">Bongoboti</strong> — your
          online destination for authentic Dhakai Jamdani, Tangail and Benarasi
          sarees in Bangladesh. Whether you are searching for a wedding saree,
          an Eid or Puja outfit, or a light cotton for every day, we have
          curated a collection to suit every occasion.
        </p>
        <p className="m-0">
          Browse sarees by occasion, fabric or weave to find what suits you
          best. Every saree we feature is{" "}
          <strong className="font-semibold">100% genuine</strong>, carefully
          selected and priced transparently — so you can shop with confidence.
        </p>
        <p className="m-0">
          Start browsing today and find the saree that is right for your next
          celebration.
        </p>
      </div>
    </div>

    <div className="flex flex-col justify-center bg-[#5f0e27] px-5 py-8 md:px-10 md:py-12">
      <h3
        className={`${displayFont.className} m-0 text-[21px] font-semibold leading-tight text-white md:text-[26px]`}
      >
        Why Shop With Bongoboti?
      </h3>
      <ul className="m-0 mt-3 list-none p-0 md:mt-5">
        {REASONS.map((reason) => (
          <li
            key={reason}
            className="m-0 flex gap-3.5 border-t border-[#d9b26a]/30 py-3 text-[15px] leading-6 text-[#fbeef1] first:border-t-0 md:py-3.5 md:text-base"
          >
            <Buti />
            {reason}
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default AboutSarees;
