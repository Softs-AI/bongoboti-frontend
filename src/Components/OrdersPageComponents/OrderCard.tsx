import { ROUTES } from "@/Routes";
import { SingleOrderDetails } from "@/Types/orderTypes";
import Image from "next/image";
import Link from "next/link";
import { FiCalendar, FiChevronRight, FiPackage } from "react-icons/fi";
import {
  formatOrderDate,
  formatTaka,
  getStatusBadgeClass,
  getStatusDotClass,
  resolveOrderImage,
} from "./orderDisplay";

const MAX_THUMBS = 3;

const OrderCard = ({
  order,
  compact = false,
}: {
  order: SingleOrderDetails;
  /** Dashboard list: one row, no product names. */
  compact?: boolean;
}) => {
  const products = order.products ?? [];
  const quantity = products.reduce((sum, p) => sum + Number(p.quantity), 0);
  const { date, time } = formatOrderDate(order.createdAt);
  const thumbs = products.slice(0, MAX_THUMBS);
  const extra = products.length - thumbs.length;
  const firstName = products[0]?.name ?? "";

  return (
    <Link
      href={ROUTES.DASHBOARD.ORDERS.VIEW(order.orderId)}
      className="group block rounded-2xl border border-gray-100 bg-white p-4 font-normal shadow-sm transition hover:-translate-y-0.5 hover:border-[#8a1538]/30 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-900">{order.orderId}</p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
            <FiCalendar className="shrink-0" /> {date} · {time}
          </p>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${getStatusBadgeClass(
            order.orderStatus,
          )}`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${getStatusDotClass(order.orderStatus)}`}
          />
          {order.orderStatus}
        </span>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div className="flex shrink-0 -space-x-3">
          {thumbs.map((product, index) => {
            const src = resolveOrderImage(product.image);
            return (
              <div
                key={`${product.productId}-${index}`}
                className="relative h-12 w-12 overflow-hidden rounded-xl border-2 border-white bg-gray-100 shadow-sm"
              >
                {src ? (
                  <Image
                    src={src}
                    alt={product.name}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                ) : (
                  <FiPackage className="m-auto h-full text-gray-400" />
                )}
              </div>
            );
          })}
          {extra > 0 && (
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-white bg-[#8a1538]/10 text-xs font-semibold text-[#8a1538]">
              +{extra}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          {!compact && firstName && (
            <p className="truncate text-sm text-gray-700">
              {firstName}
              {products.length > 1 && (
                <span className="text-gray-400">
                  {" "}
                  & {products.length - 1} more
                </span>
              )}
            </p>
          )}
          <p className="text-xs text-gray-500">
            {products.length} {products.length === 1 ? "item" : "items"} ·{" "}
            {quantity} qty
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="text-base font-bold text-gray-900">
            {formatTaka(order.totalAmount)}
          </span>
          <FiChevronRight className="text-gray-300 transition group-hover:translate-x-0.5 group-hover:text-[#8a1538]" />
        </div>
      </div>
    </Link>
  );
};

export default OrderCard;
