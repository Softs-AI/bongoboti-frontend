import form from "@/Components/ReusableComponents/CheckoutPageComponents/Checkout.module.css";
import styles from "@/Components/TrackOrderComponents/TrackOrder.module.css";
import { SingleOrderDetails } from "@/Types/orderTypes";
import { displayFont } from "@/utils/displayFont";
import { orderDate, orderTime } from "@/utils/orderDates";

/** Everything that happened to the order, newest first. */
export const OrderUpdates = ({
  orderDetails,
}: {
  orderDetails: SingleOrderDetails;
}) => {
  const history = [...(orderDetails?.trackingHistory ?? [])].reverse();

  return (
    <>
      <h2
        className={`${displayFont.className} m-0 mb-5 text-[23px] font-semibold leading-tight text-[#5f0e27]`}
      >
        Order updates
      </h2>
      {history.length ? (
        <ol className={styles.updates}>
          {history.map((update, index) => (
            <li key={update._id || index}>
              <p
                className={`m-0 text-base leading-6 ${
                  index
                    ? "font-medium text-[#4a3d41]"
                    : "font-semibold text-[#2b1016]"
                }`}
              >
                {update.message}
              </p>
              <p className="m-0 mt-0.5 text-[15px] leading-6 text-[#6d5a60]">
                {orderDate(update.time)}, {orderTime(update.time)}
              </p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="m-0 text-[15px] leading-6 text-[#5c474e]">
          No updates yet. They will show here as your order moves.
        </p>
      )}
    </>
  );
};

/** The same updates in a card of their own. */
const Tracking = ({ orderDetails }: { orderDetails: SingleOrderDetails }) => (
  <section aria-label="Order updates" className={form.card}>
    <OrderUpdates orderDetails={orderDetails} />
  </section>
);

export default Tracking;
