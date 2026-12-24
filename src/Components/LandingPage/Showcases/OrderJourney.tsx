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
    title: "We check your saree",
    text: "Our team confirms the order, checks the quality of the saree and packs it.",
    figure: "1 to 2",
    unit: "working days",
  },
  {
    title: "It comes to your door",
    text: "Inside Dhaka in 1 to 3 working days, outside Dhaka in 2 to 5. These times are estimates.",
    figure: "1 to 5",
    unit: "working days",
  },
  {
    title: "You pay when it arrives",
    text: "You see the delivery charge at checkout before you confirm.",
    figure: "Cash",
    unit: "on delivery",
  },
  {
    title: "Something wrong? Tell us",
    text: "If it arrives damaged or is not what you ordered, report it with a photo or video.",
    figure: `Within ${RETURN_POLICY.defectiveReturns.reportWindowDays}`,
    unit: "working days",
  },
];

/**
 * The four steps after ordering, set like a magazine page: a portrait that
 * runs to the edge of the screen, and what matters in each step in large type.
 */
const OrderJourney = ({ photo }: { photo?: string }) => (
  <section
    aria-labelledby="journey-heading"
    className={`bg-[#fbf4f5] ${photo ? "lg:grid lg:grid-cols-[5fr_7fr]" : ""}`}
  >
    {photo ? (
      <div className="relative aspect-square overflow-hidden bg-[#f3dfe4] sm:aspect-[16/10] lg:aspect-auto">
        <Image
          src={generateProductImage(photo)}
          alt=""
          fill
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="object-cover object-[50%_35%]"
        />
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-[3px] bg-[linear-gradient(to_right,#c9973f,#f3d9a4,#c9973f)] lg:inset-x-auto lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[3px] lg:bg-[linear-gradient(to_bottom,#c9973f,#f3d9a4,#c9973f)]"
        />
      </div>
    ) : null}
    <div className="px-4 py-10 sm:px-6 lg:px-10 lg:py-16 xl:px-16 xl:py-20 2xl:px-24">
      <SectionHeader
        id="journey-heading"
        title="From your order to your door"
        titleClassName="max-sm:shrink lg:max-xl:shrink"
      />
      <ol className="m-0 mt-3 list-none p-0 lg:mt-6">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className={`m-0 grid gap-y-2 py-5 sm:grid-cols-[190px_1fr] sm:gap-x-8 sm:py-6 lg:py-8 xl:grid-cols-[240px_1fr] xl:gap-x-12 ${
              index ? "border-0 border-t border-solid border-[#e6cfa3]" : ""
            }`}
          >
            <p className="m-0 text-[#8a1538] max-sm:flex max-sm:items-baseline max-sm:gap-2">
              <span
                className={`${displayFont.className} block text-[32px] font-medium leading-none tracking-[-0.01em] sm:text-[38px] lg:text-[clamp(40px,3.4vw,58px)]`}
              >
                {step.figure}
              </span>{" "}
              <span className="block text-base text-[#4a3d41] sm:mt-2 lg:text-lg">
                {step.unit}
              </span>
            </p>
            <div className="max-w-[30em]">
              <h3
                className={`${displayFont.className} m-0 text-[22px] font-medium leading-tight text-[#2b1016] lg:text-[clamp(24px,1.9vw,32px)]`}
              >
                {step.title}
              </h3>
              <p className="m-0 mt-1.5 text-base leading-relaxed text-[#4a3d41] lg:mt-2 lg:text-lg">
                {step.text}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-2 flex flex-wrap gap-x-12 gap-y-2 lg:mt-4">
        <RingLink href={ROUTES.SHIPPING_AND_DELIVERY}>
          Delivery details
        </RingLink>
        <RingLink href={ROUTES.RETURN_AND_REFUND}>Return policy</RingLink>
      </div>
    </div>
  </section>
);

export default OrderJourney;
