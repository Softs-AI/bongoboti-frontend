/**
 * What an order is charged for delivery. The server uses these same amounts
 * when it creates the order (createOrder in the backend's OrderControllers), so
 * change both together.
 */
export const DELIVERY_ZONES = [
  {
    value: "inside dhaka",
    label: "Inside Dhaka",
    bangla: "ঢাকার ভিতরে",
    amount: 80,
  },
  {
    value: "outside dhaka",
    label: "Outside Dhaka",
    bangla: "ঢাকার বাইরে",
    amount: 150,
  },
];

export const deliveryChargeOf = (zone: string) =>
  (DELIVERY_ZONES.find(({ value }) => value === zone) ?? DELIVERY_ZONES[1])
    .amount;
