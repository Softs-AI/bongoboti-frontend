/**
 * A date the server and the browser agree on.
 *
 * Plain `toLocaleDateString()` reads the runtime's locale and timezone, so the
 * server (UTC) and a visitor's browser can render the same timestamp
 * differently and trip a hydration mismatch. The shop is Bangladesh-based, so
 * both sides are pinned to Dhaka time and one format.
 */
export const formatDate = (value?: string | number | Date): string => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};
