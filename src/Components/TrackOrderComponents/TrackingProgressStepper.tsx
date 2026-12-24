import { Tick } from "@/Components/CartComponents/CartView";
import styles from "./TrackOrder.module.css";

const STEPS = ["Order placed", "Confirmed", "In courier", "Delivered"];

const HEADLINES = [
  { title: "Your order is placed", bangla: "আপনার অর্ডারটি আমরা পেয়েছি" },
  { title: "Your order is confirmed", bangla: "আপনার অর্ডারটি কনফার্ম হয়েছে" },
  {
    title: "Your order is on its way",
    bangla: "আপনার অর্ডারটি এখন কুরিয়ারে আছে",
  },
  {
    title: "Your order is delivered",
    bangla: "আপনার অর্ডারটি ডেলিভারি হয়েছে",
  },
];

/**
 * How far each orderStatus has come (an index into STEPS). `stopped` marks the
 * ones that did not go as planned; their own name is shown in place of the
 * step's.
 */
const STATUS_MAP: Record<string, { step: number; stopped?: string }> = {
  Pending: { step: 0 },
  Confirmed: { step: 1 },
  "Payment Received": { step: 1 },
  Packaging: { step: 1 },
  "Parcel Sent": { step: 2 },
  "In Courier": { step: 2 },
  "Assign For Delivery": { step: 2 },
  "Tracking Id Added": { step: 2 },
  Delivered: { step: 3 },
  Completed: { step: 3 },
  "Partial Delivery": { step: 3 },
  Cancelled: { step: 1, stopped: "Cancelled" },
  "Pickup Failed": { step: 1, stopped: "Pickup failed" },
  "Pickup Cancel": { step: 1, stopped: "Pickup cancelled" },
  "Pickup Cancelled": { step: 1, stopped: "Pickup cancelled" },
  "Delivery Failed": { step: 3, stopped: "Delivery failed" },
  Return: { step: 3, stopped: "Returned" },
  "Paid Return": { step: 3, stopped: "Returned" },
  "Refund Request": { step: 3, stopped: "Refund requested" },
  "Refund Request Accepted": { step: 3, stopped: "Refund accepted" },
  Refunded: { step: 3, stopped: "Refunded" },
};

const progressOf = (orderStatus: string) =>
  STATUS_MAP[orderStatus] ?? { step: 1 };

/** The order's state in a sentence, for the head of the card. */
export const trackingHeadline = (orderStatus: string) => {
  const { step, stopped } = progressOf(orderStatus);
  return stopped ? { title: stopped, bangla: "" } : HEADLINES[step];
};

const TrackingProgressStepper = ({ orderStatus }: { orderStatus: string }) => {
  const { step: current, stopped } = progressOf(orderStatus);

  return (
    <ol className={styles.steps}>
      {STEPS.map((label, index) => {
        const isNow = index === current;
        const isStopped = isNow && Boolean(stopped);
        return (
          <li
            key={label}
            data-done={index <= current || undefined}
            data-passed={index < current || undefined}
            data-now={isNow || undefined}
            data-stopped={isStopped || undefined}
            aria-current={isNow ? "step" : undefined}
            style={{ "--step": index } as React.CSSProperties}
          >
            <span aria-hidden className={styles.dot}>
              {isStopped ? (
                <svg viewBox="0 0 14 14" width="12" height="12" fill="none">
                  <path
                    d="m2 2 10 10M12 2 2 12"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <Tick />
              )}
            </span>
            {isStopped ? stopped : label}
          </li>
        );
      })}
    </ol>
  );
};

export default TrackingProgressStepper;
