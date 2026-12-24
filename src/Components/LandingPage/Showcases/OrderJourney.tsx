import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ROUTES } from "@/Routes";
import { RETURN_POLICY } from "@/config/returnPolicy";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";
import SectionHeader from "./SectionHeader";
import { RingLink } from "./shared";

/**
 * What happens after ordering. Every line restates the published shipping and
 * return policies; change them there first.
 */
const STEPS = [
  {
    icon: (
      <>
        <path d="M9 13h30v24H9Z" />
        <path d="M9 21h30" />
        <path stroke="#c9973f" d="m17 29 5 4.5 9-8.5" />
      </>
    ),
    title: "We check your saree",
    text: "Our team confirms the order, checks the quality of the saree and packs it.",
    figure: "1 to 2",
    unit: "working days",
  },
  {
    icon: (
      <>
        <path d="M9 40V20L24 8l15 12v20Z" />
        <path d="M19 40V27h10v13" />
        <path stroke="#c9973f" d="M5 40h38" />
      </>
    ),
    title: "It comes to your door",
    text: "Inside Dhaka in 1 to 3 working days, outside Dhaka in 2 to 5. These times are estimates.",
    figure: "1 to 5",
    unit: "working days",
  },
  {
    icon: (
      <>
        <path d="M6 14h36v21H6Z" />
        <circle cx="24" cy="24.5" r="5.5" />
        <path stroke="#c9973f" d="M12 20v9M36 20v9" />
      </>
    ),
    title: "You pay when it arrives",
    text: "You see the delivery charge at checkout before you confirm.",
    figure: "Cash",
    unit: "on delivery",
  },
  {
    icon: (
      <>
        <path d="M7 15h8l3-5h12l3 5h8v23H7Z" />
        <circle cx="24" cy="26" r="7" />
        <path stroke="#c9973f" d="M20.5 26a3.5 3.5 0 0 1 3.5-3.5" />
      </>
    ),
    title: "Something wrong? Tell us",
    text: "If it arrives damaged or is not what you ordered, report it with a photo or video.",
    figure: `Within ${RETURN_POLICY.defectiveReturns.reportWindowDays}`,
    unit: "working days",
  },
];

/**
 * The four steps after ordering, strung on one gold thread beside a portrait.
 */
const OrderJourney = ({ photo }: { photo?: string }) => (
  <section
    aria-labelledby="journey-heading"
    className="px-4 py-10 sm:px-6 lg:px-10 lg:py-20 xl:px-16"
  >
    <SectionHeader
      id="journey-heading"
      title="From your order to your door"
      titleClassName="max-sm:shrink"
    />
    <div
      className={`mt-5 lg:mt-10 ${photo ? "lg:grid lg:grid-cols-[5fr_7fr] lg:gap-12 xl:gap-20" : ""}`}
    >
      {photo ? (
        <div className="group relative aspect-[5/4] overflow-hidden rounded-2xl bg-[#f3dfe4] lg:aspect-auto">
          <Image
            src={generateProductImage(photo)}
            alt=""
            fill
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover object-[50%_30%] transition-transform duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.03]"
          />
        </div>
      ) : null}

      <div className="lg:py-4">
        <ol className="m-0 mt-8 list-none p-0 lg:mt-0">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="relative m-0 grid grid-cols-[60px_1fr] gap-x-4 pb-8 last:pb-0 sm:gap-x-6 lg:grid-cols-[92px_1fr] lg:gap-x-8 lg:pb-12"
            >
              {/* The thread, from this seal to the next. */}
              {index < STEPS.length - 1 ? (
                <span
                  aria-hidden
                  className="absolute bottom-0 left-[29px] top-0 w-[2px] bg-[linear-gradient(to_bottom,#c9973f,#f3d9a4)] lg:left-[45px]"
                />
              ) : null}
              <span
                aria-hidden
                className="relative flex h-[60px] w-[60px] items-center justify-center rounded-full border border-solid border-[#d9b26a] bg-[#fbf4f5] text-[#7a1232] shadow-[0_0_0_5px_#fff] lg:h-[92px] lg:w-[92px] lg:shadow-[0_0_0_8px_#fff]"
              >
                <svg
                  viewBox="0 0 48 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-8 w-8 lg:h-12 lg:w-12"
                >
                  {step.icon}
                </svg>
              </span>
              <div className="xl:grid xl:grid-cols-[1fr_auto] xl:gap-x-10">
                <div className="max-w-[30em]">
                  <h3
                    className={`${displayFont.className} m-0 text-[23px] font-medium leading-tight text-[#2b1016] lg:text-[clamp(26px,2.1vw,36px)]`}
                  >
                    {step.title}
                  </h3>
                  <p className="m-0 mt-1.5 text-base leading-relaxed text-[#4a3d41] lg:mt-2 lg:text-lg">
                    {step.text}
                  </p>
                </div>
                <p className="m-0 mt-2 flex items-baseline gap-2 text-[#8a1538] xl:mt-0 xl:w-[170px] xl:flex-col xl:items-end xl:gap-1.5 xl:text-right">
                  <span
                    className={`${displayFont.className} whitespace-nowrap text-[23px] font-medium leading-none lg:text-[clamp(28px,2.5vw,42px)]`}
                  >
                    {step.figure}
                  </span>{" "}
                  <span className="text-base text-[#4a3d41] lg:text-lg">
                    {step.unit}
                  </span>
                </p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-7 flex flex-wrap gap-x-12 gap-y-2 lg:mt-10 lg:pl-[124px]">
          <RingLink href={ROUTES.SHIPPING_AND_DELIVERY}>
            Delivery details
          </RingLink>
          <RingLink href={ROUTES.RETURN_AND_REFUND}>Return policy</RingLink>
        </div>
      </div>
    </div>
  </section>
);

export default OrderJourney;
