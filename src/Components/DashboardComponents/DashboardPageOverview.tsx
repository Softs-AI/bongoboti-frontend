"use client";
import { ROUTES } from "@/Routes";
import { getUserDashboardDetailsApi, getUserDetailsApi } from "@/services/userServices";
import { getOrdersListApi } from "@/services/orderServices";
import { getMyWalletApi } from "@/services/walletServices";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useMemo } from "react";
import { toast } from "react-hot-toast";
import { FiArrowRight, FiCopy, FiGift, FiShoppingBag, FiStar } from "react-icons/fi";
import OrderCard from "../OrdersPageComponents/OrderCard";
import {
  OrderCardSkeleton,
  sortOrdersNewestFirst,
} from "../OrdersPageComponents/OrdersPageOverview";
import { formatTaka, getStatusGroup } from "../OrdersPageComponents/orderDisplay";
import SalesSummery from "./SalesSummery";

interface Props {
  accessToken: string;
}

const RECENT_COUNT = 4;

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};

const DashboardPageOverview = ({ accessToken }: Props) => {
  const enabled = Boolean(accessToken);

  const summaryQuery = getUserDashboardDetailsApi();
  const { data, isLoading } = useQuery(summaryQuery.getKey(), summaryQuery.api, {
    refetchOnWindowFocus: false,
    enabled,
  });

  const userQuery = getUserDetailsApi();
  const { data: user } = useQuery(userQuery.getKey(), userQuery.api, {
    refetchOnWindowFocus: false,
    enabled,
  });

  const ordersQuery = getOrdersListApi();
  const { data: orders, isLoading: isOrdersLoading } = useQuery(
    ordersQuery.getKey(),
    ordersQuery.api,
    { refetchOnWindowFocus: false, enabled },
  );

  const walletQuery = getMyWalletApi();
  const { data: wallet } = useQuery(walletQuery.getKey(), walletQuery.api, {
    refetchOnWindowFocus: false,
    enabled,
  });

  const sorted = useMemo(
    () => sortOrdersNewestFirst(orders?.results),
    [orders?.results],
  );
  const recent = sorted.slice(0, RECENT_COUNT);
  // Not provided by the summary endpoint, so counted from the orders.
  const deliveredItems = useMemo(
    () =>
      sorted
        .filter((o) => getStatusGroup(o.orderStatus) === "delivered")
        .reduce(
          (sum, o) =>
            sum + (o.products ?? []).reduce((s, p) => s + Number(p.quantity), 0),
          0,
        ),
    [sorted],
  );

  const summery = data?.result?.summery;
  const firstName = user?.result?.name?.split(" ")[0] ?? "there";
  const walletInfo = wallet?.result;
  const hasOrders = Boolean(summery?.totalOrderCount);

  const copyCode = async () => {
    if (!walletInfo?.referralCode) return;
    try {
      await navigator.clipboard.writeText(walletInfo.referralCode);
      toast.success("Referral code copied");
    } catch {
      toast.error("Could not copy");
    }
  };

  return (
    <div className="space-y-6 font-normal">
      {/* Greeting */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-gray-500">{greeting()},</p>
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
            {firstName} 👋
          </h1>
        </div>
        <Link
          href={ROUTES.HOME}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8a1538] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#8a1538]/20 transition hover:opacity-90"
        >
          <FiShoppingBag /> Continue shopping
        </Link>
      </div>

      {/* Highlights */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#8a1538] to-[#760f29] p-5 text-white shadow-md">
          <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-10 right-16 h-24 w-24 rounded-full bg-white/5" />
          <div className="relative">
            <p className="flex items-center gap-1.5 text-sm text-white/80">
              <FiStar /> Wallet points
            </p>
            <p className="mt-1 text-3xl font-bold">
              {walletInfo?.walletPoints ?? 0}
              <span className="ml-1 text-sm font-medium text-white/80">
                = {formatTaka(walletInfo?.walletPoints ?? 0)}
              </span>
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {walletInfo?.referralCode && (
                <button
                  type="button"
                  onClick={copyCode}
                  className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-3 py-1.5 text-sm font-medium backdrop-blur transition hover:bg-white/25"
                >
                  <FiGift />
                  <span className="font-mono tracking-widest">
                    {walletInfo.referralCode}
                  </span>
                  <FiCopy className="text-white/70" />
                </button>
              )}
              <Link
                href={ROUTES.DASHBOARD.WALLET}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm font-semibold text-white/90 hover:text-white"
              >
                Wallet & referrals <FiArrowRight />
              </Link>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total spent on delivered orders</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">
            {formatTaka(summery?.deliveredOrderAmount)}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-gray-50 px-3 py-2">
              <p className="text-xs text-gray-500">Items received</p>
              <p className="font-semibold text-gray-900">{deliveredItems}</p>
            </div>
            <div className="rounded-xl bg-gray-50 px-3 py-2">
              <p className="text-xs text-gray-500">Orders placed</p>
              <p className="font-semibold text-gray-900">
                {summery?.totalOrderCount ?? 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Status tiles */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-gray-100" />
          ))}
        </div>
      ) : (
        hasOrders && <SalesSummery summery={summery} />
      )}

      {/* Recent orders */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Recent orders</h2>
          {sorted.length > RECENT_COUNT && (
            <Link
              href={ROUTES.DASHBOARD.ORDERS.HOME}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#8a1538] hover:underline"
            >
              View all <FiArrowRight />
            </Link>
          )}
        </div>
        {isOrdersLoading ? (
          <div className="grid gap-3 lg:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <OrderCardSkeleton key={i} />
            ))}
          </div>
        ) : recent.length ? (
          <div className="grid gap-3 lg:grid-cols-2">
            {recent.map((order) => (
              <OrderCard key={order._id} order={order} compact />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-200 bg-gray-50/60 px-6 py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#8a1538]/10 text-2xl text-[#8a1538]">
              <FiShoppingBag />
            </div>
            <p className="mt-3 font-semibold text-gray-900">No orders yet</p>
            <p className="mt-1 text-sm text-gray-500">
              Your first glow-up is a few taps away.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};

export default DashboardPageOverview;
