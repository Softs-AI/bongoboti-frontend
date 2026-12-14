export type DeliveryZone = "inside dhaka" | "outside dhaka";

/**
 * ipapi.co answers with the city on its own — "Dhaka" for the capital,
 * "Gazipur" or "Narayanganj" for the towns around it. The city is the signal to
 * read, not the region: those towns sit inside Dhaka *Division* while being an
 * outside-Dhaka delivery.
 */
const DHAKA_CITY = /^dhaka$/i;

/**
 * The zone a looked-up location falls in, or `null` when it cannot be told.
 *
 * `null` is a real answer and every caller must respect it: a blocked lookup,
 * a rate-limited geo API or a missing city has to leave the existing default
 * alone rather than guess and overcharge somebody.
 */
export function zoneFromLocation(location: {
  city?: string | null;
  country?: string | null;
}): DeliveryZone | null {
  // Shipping is domestic, so anywhere abroad is certainly not a Dhaka delivery.
  // A VPN reads as foreign here, which the manual radio undoes.
  if (location.country && location.country !== "BD") return "outside dhaka";

  const city = location.city?.trim();
  if (!city) return null;

  return DHAKA_CITY.test(city) ? "inside dhaka" : "outside dhaka";
}
