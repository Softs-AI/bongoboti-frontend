import { ROUTES } from "@/Routes";
import { RETURN_POLICY } from "@/config/returnPolicy";
import { displayFont } from "@/utils/displayFont";
import { RingLink } from "./shared";
import { titleClass } from "./titleClass";

/**
 * What happens after ordering. Every line restates the published shipping and
 * return policies; change them there first.
 */
const STEPS = [
  {
    title: "We check your saree",
    text: "Our team confirms the order, checks the quality of the saree and packs it within 1 to 2 working days.",
  },
  {
    title: "It comes to your door",
    text: "Inside Dhaka in 1 to 3 working days, outside Dhaka in 2 to 5. These times are estimates.",
  },
  {
    title: "You pay when it arrives",
    text: "Cash on delivery. You see the delivery charge at checkout before you confirm.",
  },
  {
    title: "Something wrong? Tell us",
    text: `If it arrives damaged or is not what you ordered, report it within ${RETURN_POLICY.defectiveReturns.reportWindowDays} working days, with a photo or video.`,
  },
];

const OrderJourney = () => (
  <section
    aria-labelledby="journey-heading"
    className="bg-[radial-gradient(90%_120%_at_50%_0%,#7a1232,#5f0e27_45%,#35060f)] px-4 py-12 text-white sm:px-6 lg:px-10 lg:py-20 xl:px-16"
  >
    <h2 id="journey-heading" className={`${titleClass} text-white`}>
      From your order to your door
    </h2>
    <ol className="m-0 mt-8 grid list-none p-0 lg:mt-14 lg:grid-cols-4">
      {STEPS.map((step, index) => (
        <li
          key={step.title}
          className="relative m-0 pb-8 pl-14 last:pb-0 lg:pb-0 lg:pl-0 lg:pr-8 xl:pr-12"
        >
          {/* The thread that runs from one step to the next. */}
          {index < STEPS.length - 1 ? (
            <span
              aria-hidden
              className="absolute bottom-0 left-[19px] top-10 w-[2px] bg-[#d9b26a] opacity-60 lg:bottom-auto lg:left-12 lg:right-0 lg:top-[23px] lg:h-[2px] lg:w-auto"
            />
          ) : null}
          <span
            aria-hidden
            className={`${displayFont.className} absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full border border-[#d9b26a] text-lg font-medium text-[#f3d9a4] lg:static lg:h-12 lg:w-12 lg:text-xl`}
          >
            {index + 1}
          </span>
          <h3
            className={`${displayFont.className} m-0 pt-1 text-[22px] font-medium leading-tight text-[#f3d9a4] lg:pt-6 lg:text-[clamp(24px,1.9vw,30px)]`}
          >
            {step.title}
          </h3>
          <p className="m-0 mt-2 text-base leading-relaxed text-[#f3e3e7] lg:mt-3 lg:text-lg">
            {step.text}
          </p>
        </li>
      ))}
    </ol>
    <div className="mt-8 flex flex-col items-start gap-x-12 gap-y-2 sm:flex-row lg:mt-12">
      <RingLink dark href={ROUTES.SHIPPING_AND_DELIVERY}>
        Delivery details
      </RingLink>
      <RingLink dark href={ROUTES.RETURN_AND_REFUND}>
        Return policy
      </RingLink>
    </div>
  </section>
);

export default OrderJourney;
