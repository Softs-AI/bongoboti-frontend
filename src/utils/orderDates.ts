/* The shop's own clock, whatever zone the server or the visitor is in. */
const ZONE = "Asia/Dhaka";

/** 24 Dec 2026 */
export const orderDate = (date?: Date | string) =>
  date
    ? new Date(date).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: ZONE,
      })
    : "";

/** 6:21 pm */
export const orderTime = (date?: Date | string) =>
  date
    ? new Date(date)
        .toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          timeZone: ZONE,
        })
        .toLowerCase()
    : "";
