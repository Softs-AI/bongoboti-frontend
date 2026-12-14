// Steps: Created -> Booked/Cancelled -> In Transit -> Delivered/Refunded
// Each step has a primary label and an alternate label for the negative path
const STEPS = [
  { label: "Created" },
  { label: "Booked", altLabel: "Cancelled" },
  { label: "In Courier" },
  { label: "Delivered", altLabel: "Refunded" },
];

// Map every possible orderStatus to (stepIndex, isCancelled/refunded)
const STATUS_MAP: Record<string, { step: number; negative?: boolean }> = {
  Pending: { step: 0 },
  Confirmed: { step: 1 },
  "Payment Received": { step: 1 },
  Packaging: { step: 1 },
  "Parcel Sent": { step: 2 },
  "In Courier": { step: 2 },
  "Assign For Delivery": { step: 2 },
  "Tracking Id Added": { step: 2 },
  Delivered: { step: 3 },
  Cancelled: { step: 1, negative: true },
  "Pickup Failed": { step: 1, negative: true },
  "Pickup Cancelled": { step: 1, negative: true },
  "Partial Delivery": { step: 3 },
  "Paid Return": { step: 3, negative: true },
  "Refund Request": { step: 3, negative: true },
  "Refund Request Accepted": { step: 3, negative: true },
  Refunded: { step: 3, negative: true },
};

interface Props {
  orderStatus: string;
}

const TrackingProgressStepper = ({ orderStatus }: Props) => {
  const mapped = STATUS_MAP[orderStatus] ?? { step: 1 };
  const activeIndex = mapped.step;
  const isNegative = !!mapped.negative;

  const accentColor = isNegative ? "rgb(239 68 68)" : "rgb(239 68 68)"; // red for both track lines
  const dotActive = isNegative
    ? "border-red-500 bg-red-500"
    : "border-red-500 bg-red-500";
  const dotInactive = "border-gray-300 bg-white";

  // Progress percentage for the line
  const progressPercent =
    STEPS.length > 1 ? (activeIndex / (STEPS.length - 1)) * 100 : 0;

  return (
    <div className="my-6">
      <h3 className="mb-5 text-base font-bold text-gray-800">
        Tracking Details
      </h3>

      {/* Stepper */}
      <div className="relative px-2">
        {/* Background track */}
        <div className="absolute left-[calc(12.5%)] right-[calc(12.5%)] top-[9px] h-[5px] rounded-full bg-gray-200" />

        {/* Active track */}
        <div
          className="absolute left-[calc(12.5%)] top-[9px] h-[5px] rounded-full transition-all duration-500"
          style={{
            width: `${progressPercent * 0.75}%`,
            backgroundColor: accentColor,
          }}
        />

        {/* Truck icon at active position */}
        <div
          className="pointer-events-none absolute top-[-30px] z-10 transition-all duration-500"
          style={{
            left: `calc(12.5% + ${progressPercent * 0.75}% - 20px)`,
          }}
        >
          <TruckIcon />
        </div>

        {/* Steps */}
        <div className="relative flex justify-between">
          {STEPS.map((step, index) => {
            const isCompleted = index <= activeIndex;
            // Show alt label if this step is the active one and we're on the negative path
            const showAlt =
              isNegative && index === activeIndex && step.altLabel;
            const label = showAlt ? step.altLabel : step.label;

            return (
              <div
                key={step.label}
                className="flex w-[25%] flex-col items-center"
              >
                {/* Dot */}
                <div
                  className={`z-[1] h-[22px] w-[22px] rounded-full border-[3px] transition-colors ${
                    isCompleted ? dotActive : dotInactive
                  }`}
                />
                {/* Label */}
                <p
                  className={`mt-2 text-center text-[10px] leading-tight sm:text-xs ${
                    isCompleted
                      ? showAlt
                        ? "font-semibold text-red-600"
                        : "font-semibold text-gray-800"
                      : "text-gray-400"
                  }`}
                >
                  {label}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TrackingProgressStepper;

const TruckIcon = () => (
  <svg
    width="36"
    height="36"
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Truck body */}
    <rect x="4" y="20" width="34" height="22" rx="3" fill="#E53E3E" />
    {/* Cabin */}
    <path
      d="M38 28H48C50.2091 28 52 29.7909 52 32V39C52 40.6569 50.6569 42 49 42H38V28Z"
      fill="#E53E3E"
    />
    {/* Windshield */}
    <path d="M40 30H46C47.6569 30 49 31.3431 49 33V36H40V30Z" fill="#FFF5F5" />
    {/* Wheels */}
    <circle cx="16" cy="44" r="5" fill="#2D3748" />
    <circle cx="16" cy="44" r="2.5" fill="#A0AEC0" />
    <circle cx="44" cy="44" r="5" fill="#2D3748" />
    <circle cx="44" cy="44" r="2.5" fill="#A0AEC0" />
    {/* Package on truck */}
    <rect x="10" y="24" width="10" height="10" rx="1" fill="#FC8181" />
    <rect x="22" y="27" width="8" height="7" rx="1" fill="#FC8181" />
    {/* Text area hint */}
    <rect x="11" y="26" width="8" height="1.5" rx="0.5" fill="#FFF5F5" />
    <rect x="11" y="29" width="6" height="1.5" rx="0.5" fill="#FFF5F5" />
  </svg>
);
