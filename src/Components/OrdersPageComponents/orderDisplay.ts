import { generateProductImage } from "@/Components/utils/GenerateProductImage";

export type OrderStatusGroup = "active" | "delivered" | "cancelled" | "returned";

const DELIVERED = ["Delivered", "Completed"];
const CANCELLED = ["Cancelled", "Duplicate Order"];
const RETURNED = ["Refunded", "Delivery Failed", "Return", "Paid Return"];

export const getStatusGroup = (status?: string): OrderStatusGroup => {
  if (!status) return "active";
  if (DELIVERED.includes(status)) return "delivered";
  if (CANCELLED.includes(status)) return "cancelled";
  if (RETURNED.includes(status)) return "returned";
  return "active";
};

/** Badge colours per group; "Pending" gets its own amber so it stands out. */
export const getStatusBadgeClass = (status?: string) => {
  if (status === "Pending") return "bg-amber-50 text-amber-700 ring-amber-200";
  switch (getStatusGroup(status)) {
    case "delivered":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    case "cancelled":
      return "bg-rose-50 text-rose-700 ring-rose-200";
    case "returned":
      return "bg-violet-50 text-violet-700 ring-violet-200";
    default:
      return "bg-sky-50 text-sky-700 ring-sky-200";
  }
};

export const getStatusDotClass = (status?: string) => {
  if (status === "Pending") return "bg-amber-500";
  switch (getStatusGroup(status)) {
    case "delivered":
      return "bg-emerald-500";
    case "cancelled":
      return "bg-rose-500";
    case "returned":
      return "bg-violet-500";
    default:
      return "bg-sky-500";
  }
};

export const resolveOrderImage = (image?: string) => {
  if (!image) return "";
  return image.startsWith("http") ? image : generateProductImage(image);
};

export const formatTaka = (value?: number) =>
  `৳${Number(value ?? 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

export const formatOrderDate = (value: Date | string) => {
  const date = new Date(value);
  return {
    date: new Intl.DateTimeFormat("en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date),
    time: new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date),
  };
};
