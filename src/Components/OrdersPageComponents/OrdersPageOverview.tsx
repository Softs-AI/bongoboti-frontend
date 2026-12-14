"use client";
import { ROUTES } from "@/Routes";
import { SingleOrderDetails } from "@/Types/orderTypes";
import { getOrdersListApi } from "@/services/orderServices";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useMemo, useState } from "react";
import { FiSearch, FiShoppingBag } from "react-icons/fi";
import OrderCard from "./OrderCard";
import { getStatusGroup, OrderStatusGroup } from "./orderDisplay";

interface Props {
  accessToken: string;
}

type Filter = "all" | OrderStatusGroup;

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
  { key: "returned", label: "Returned" },
];

const PAGE_SIZE = 10;

/** Newest first; the API returns them oldest first. */
export const sortOrdersNewestFirst = (orders?: SingleOrderDetails[]) =>
  [...(orders ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

export const OrderCardSkeleton = () => (
  <div className="animate-pulse rounded-2xl border border-gray-100 bg-white p-4">
    <div className="flex justify-between">
      <div className="h-4 w-28 rounded bg-gray-100" />
      <div className="h-5 w-20 rounded-full bg-gray-100" />
    </div>
    <div className="mt-4 flex items-center gap-3">
      <div className="h-12 w-12 rounded-xl bg-gray-100" />
      <div className="h-3 flex-1 rounded bg-gray-100" />
      <div className="h-4 w-16 rounded bg-gray-100" />
    </div>
  </div>
);

const OrdersPageOverview = ({ accessToken }: Props) => {
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const { api, getKey } = getOrdersListApi();
  const { data: orders, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    enabled: Boolean(accessToken),
  });

  const sorted = useMemo(
    () => sortOrdersNewestFirst(orders?.results),
    [orders?.results],
  );

  const counts = useMemo(() => {
    const result: Record<Filter, number> = {
      all: sorted.length,
      active: 0,
      delivered: 0,
      cancelled: 0,
      returned: 0,
    };
    sorted.forEach((order) => {
      result[getStatusGroup(order.orderStatus)] += 1;
    });
    return result;
  }, [sorted]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return sorted.filter((order) => {
      if (filter !== "all" && getStatusGroup(order.orderStatus) !== filter) {
        return false;
      }
      if (!query) return true;
      return (
        order.orderId.toLowerCase().includes(query) ||
        (order.products ?? []).some((p) =>
          p.name?.toLowerCase().includes(query),
        )
      );
    });
  }, [sorted, filter, search]);

  const shown = filtered.slice(0, visible);

  return (
    <div className="font-normal">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 md:text-2xl">
            My Orders
          </h1>
          <p className="text-sm text-gray-500">
            {isLoading
              ? "Loading your orders…"
              : `${counts.all} ${counts.all === 1 ? "order" : "orders"} in total`}
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisible(PAGE_SIZE);
            }}
            placeholder="Search order no or product"
            className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20"
          />
        </div>
      </div>

      {/* Status filter */}
      <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {FILTERS.map(({ key, label }) => {
          const active = filter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setFilter(key);
                setVisible(PAGE_SIZE);
              }}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                active
                  ? "bg-[#8a1538] text-white shadow-sm"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {label}
              <span
                className={`rounded-full px-1.5 text-xs ${
                  active ? "bg-white/20" : "bg-white text-gray-500"
                }`}
              >
                {counts[key]}
              </span>
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <OrderCardSkeleton key={i} />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-200 bg-gray-50/60 px-6 py-14 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#8a1538]/10 text-2xl text-[#8a1538]">
            <FiShoppingBag />
          </div>
          <p className="mt-3 font-semibold text-gray-900">
            {counts.all === 0 ? "No orders yet" : "No orders match"}
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {counts.all === 0
              ? "Your orders will show up here once you place one."
              : "Try a different filter or search."}
          </p>
          {counts.all === 0 && (
            <Link
              href={ROUTES.HOME}
              className="mt-4 rounded-xl bg-[#8a1538] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
            >
              Start shopping
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="grid gap-3 lg:grid-cols-2">
            {shown.map((order) => (
              <OrderCard key={order._id} order={order} />
            ))}
          </div>
          {filtered.length > visible && (
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-[#8a1538] hover:text-[#8a1538]"
              >
                Show more ({filtered.length - visible} left)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default OrdersPageOverview;
