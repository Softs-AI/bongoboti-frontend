"use client";
import {
  getMyWalletApi,
  getMyWalletHistoryApi,
} from "@/services/walletServices";
import { WalletTransactionType } from "@/Types/walletTypes";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "react-hot-toast";
import {
  FiClock,
  FiCopy,
  FiGift,
  FiLock,
  FiShare2,
  FiStar,
} from "react-icons/fi";

const TYPE_LABEL: Record<WalletTransactionType, string> = {
  REFERRAL_EARN: "Referral reward",
  PURCHASE_EARN: "Purchase reward",
  REDEEM: "Redeemed",
  REDEEM_REFUND: "Redeem refunded",
  REFERRAL_REVERSAL: "Referral reversed",
  PURCHASE_REVERSAL: "Purchase reward reversed",
  ADMIN_ADJUSTMENT: "Adjustment",
};

const PAGE_SIZE = 15;

const StatCard = ({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) => (
  <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
    <p className="text-xs text-gray-500">{label}</p>
    <p className="mt-1 text-xl font-bold text-gray-900">{value}</p>
  </div>
);

const WalletPageOverview = ({ accessToken }: { accessToken: string }) => {
  const [page, setPage] = useState(1);

  const { api, getKey } = getMyWalletApi();
  const { data: wallet, isLoading } = useQuery(getKey(), api, {
    enabled: Boolean(accessToken),
    refetchOnWindowFocus: false,
    refetchOnMount: "always",
  });

  const history = getMyWalletHistoryApi(page, PAGE_SIZE);
  const { data: historyData, isLoading: isHistoryLoading } = useQuery(
    history.getKey(),
    history.api,
    { enabled: Boolean(accessToken), keepPreviousData: true },
  );

  const summary = wallet?.result;
  const rules = summary?.rules;
  const items = historyData?.result?.items ?? [];
  const totalPages = Math.max(
    1,
    Math.ceil((historyData?.result?.total ?? 0) / PAGE_SIZE),
  );

  const shareText = summary
    ? `Use my Bongoboti referral code ${summary.referralCode} and get ${rules?.referralDiscountPercent}% off your order! https://bongoboti.com`
    : "";

  const copyCode = async () => {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(summary.referralCode);
      toast.success("Referral code copied");
    } catch {
      toast.error("Could not copy");
    }
  };

  const shareCode = async () => {
    if (!summary) return;
    if (navigator.share) {
      try {
        await navigator.share({ text: shareText });
      } catch {
        /* user closed the share sheet */
      }
    } else {
      await navigator.clipboard.writeText(shareText).catch(() => undefined);
      toast.success("Share message copied");
    }
  };

  if (isLoading) {
    return <p className="p-4 text-sm text-gray-500">Loading wallet…</p>;
  }
  if (!summary) {
    return (
      <p className="p-4 text-sm text-red-600">Could not load your wallet.</p>
    );
    return (
      <p className="p-4 text-sm text-red-600">Could not load your wallet.</p>
    );
  }

  const toGo = Math.max(
    0,
    (rules?.minRedeemPoints ?? 100) - summary.walletPoints,
  );
  // Codes work only once the customer has a delivered order.
  const canRefer = summary.canRefer !== false;
  const pending =
    Number(summary.pendingReferralPoints ?? 0) +
    Number(summary.pendingPurchasePoints ?? 0);

  return (
    <div className="space-y-5">
      {/* Balance + referral code */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-gradient-to-br from-[#8a1538] to-[#6b1030] p-5 text-white shadow">
          <p className="flex items-center gap-1.5 text-sm opacity-90">
            <FiStar /> Wallet balance
          </p>
          <p className="mt-2 text-4xl font-bold">
            {summary.walletPoints}
            <span className="ml-1 text-base font-medium opacity-90">
              points
            </span>
          </p>
          <p className="mt-1 text-sm opacity-90">
            = ৳{summary.walletPoints * (rules?.pointValueTaka ?? 1)}
          </p>
          <p className="mt-3 text-xs opacity-90">
            {summary.canRedeem
              ? "You can redeem your points at checkout."
              : `Redeem from ${rules?.minRedeemPoints} points — ${toGo} to go.`}
          </p>
          {pending > 0 && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-black/20 px-2.5 py-1 text-xs">
              <FiClock className="shrink-0" /> +{pending} points pending — added
              when the orders are delivered
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="flex items-center gap-1.5 text-sm text-gray-600">
            <FiGift className="text-[#8a1538]" /> Your referral code
          </p>
          {!canRefer ? (
            <div className="mt-2 rounded-xl border border-dashed border-amber-300 bg-amber-50 p-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-2xl font-bold tracking-[0.3em] text-gray-400">
                  {summary.referralCode}
                </span>
                <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                  <FiLock className="h-3 w-3" /> Not active yet
                </span>
              </div>
              <p className="mt-2 text-xs text-amber-900">
                Your code unlocks after your first order is delivered. Until
                then, nobody can use it.
              </p>
            </div>
          ) : (
            <div className="mt-2 flex items-center gap-3">
              <span className="rounded-lg bg-gray-100 px-3 py-1.5 font-mono text-2xl font-bold tracking-[0.3em] text-gray-900">
                {summary.referralCode}
              </span>
              <button
                type="button"
                onClick={copyCode}
                className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50"
                aria-label="Copy referral code"
              >
                <FiCopy />
              </button>
              <button
                type="button"
                onClick={shareCode}
                className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50"
                aria-label="Share referral code"
              >
                <FiShare2 />
              </button>
            </div>
          )}
          <p className="mt-3 text-xs text-gray-500">
            Friends get {rules?.referralDiscountPercent}% off their first order
            with your code, and you earn {rules?.referrerRewardPercent}% as
            points on <strong>every order they place — for life</strong>. You
            also earn {rules?.selfPurchaseRewardPercent}% on every order you
            place. Points are added when an order is delivered and removed if
            it's cancelled or returned.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Friends' orders" value={summary.referredOrderCount} />
        <StatCard
          label="Earned from referrals"
          value={summary.totalReferralEarned}
        />
        <StatCard
          label="Earned from purchases"
          value={summary.totalPurchaseEarned}
        />
        <StatCard label="Redeemed" value={summary.totalRedeemed} />
      </div>

      {/* History */}
      <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <h3 className="mb-3 font-semibold text-gray-900">Points history</h3>
        {isHistoryLoading ? (
          <p className="text-sm text-gray-500">Loading…</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-gray-500">
            No points yet. Place an order or share your code to start earning.
          </p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {items.map((item) => (
              <li
                key={item._id}
                className="flex items-start justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    {TYPE_LABEL[item.type] ?? item.type}
                  </p>
                  <p className="truncate text-xs text-gray-500">{item.note}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(item.createdAt).toLocaleString("en-GB", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p
                    className={`text-sm font-semibold ${
                      item.points >= 0 ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {item.points >= 0 ? "+" : ""}
                    {item.points}
                  </p>
                  <p className="text-xs text-gray-400">
                    Bal {item.balanceAfter}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}

        {totalPages > 1 && (
          <div className="mt-3 flex items-center justify-between text-sm">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border px-3 py-1.5 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-gray-500">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border px-3 py-1.5 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default WalletPageOverview;
