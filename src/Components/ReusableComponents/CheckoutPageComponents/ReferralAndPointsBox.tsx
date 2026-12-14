import { ReferralAndPoints } from "@/hooks/useReferralAndPoints";
import { FiGift, FiStar } from "react-icons/fi";

const ReferralAndPointsBox = ({ wallet }: { wallet: ReferralAndPoints }) => {
  const {
    referralInput,
    setReferralInput,
    appliedReferral,
    referralMessage,
    isCheckingReferral,
    applyReferral,
    removeReferral,
    referralBlockedByCoupon,
    linkedReferrerName,
    isLoggedIn,
    walletPoints,
    minRedeemPoints,
    canRedeem,
    useRedeem,
    setUseRedeem,
    redeemPoints,
  } = wallet;

  return (
    <div className="mt-5 space-y-4">
      {/* Referral code */}
      <div>
        <label
          htmlFor="referralCode"
          className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-gray-700"
        >
          <FiGift className="text-[#8a1538]" /> Have a referral code?
        </label>
        {linkedReferrerName ? (
          <div className="rounded-xl border border-[#8a1538]/20 bg-[#fcf3f5] px-3 py-2.5 text-xs text-gray-700">
            You joined with{" "}
            <span className="font-semibold text-[#6b1030]">
              {linkedReferrerName}
            </span>
            &apos;s referral — they earn points on this order too. 💛
          </div>
        ) : appliedReferral ? (
          <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-3 py-2.5 text-sm">
            <span className="font-medium text-green-700">
              {appliedReferral.code} · {appliedReferral.percent}% off
            </span>
            <button
              type="button"
              onClick={removeReferral}
              className="text-xs font-semibold text-gray-500 hover:text-red-600"
            >
              Remove
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <input
              type="text"
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              maxLength={6}
              id="referralCode"
              name="referralCode"
              placeholder="e.g. GLW7K2"
              value={referralInput}
              onChange={(e) =>
                setReferralInput(
                  e.target.value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase(),
                )
              }
              className="w-full rounded-xl border border-gray-200 bg-gray-50/60 px-3 py-2.5 font-mono text-base uppercase tracking-widest outline-none placeholder:font-sans placeholder:normal-case placeholder:tracking-normal transition-colors placeholder:text-gray-400 focus:border-[#8a1538] focus:bg-white focus:ring-2 focus:ring-[#8a1538]/20"
            />
            <button
              className="shrink-0 rounded-xl bg-[#8a1538] px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-gray-300"
              onClick={applyReferral}
              disabled={referralInput.length !== 6 || isCheckingReferral}
              type="button"
            >
              {isCheckingReferral ? "..." : "Apply"}
            </button>
          </div>
        )}
        {referralBlockedByCoupon ? (
          <span className="mt-1.5 block text-xs font-medium text-red-600">
            A referral code can&apos;t be combined with a coupon. Remove the
            coupon to use it.
          </span>
        ) : referralMessage ? (
          <span
            className={`mt-1.5 block text-xs font-medium ${
              referralMessage.isError ? "text-red-600" : "text-green-600"
            }`}
          >
            {referralMessage.text}
          </span>
        ) : null}
      </div>

      {/* Wallet points */}
      {isLoggedIn && (
        <div className="rounded-xl border border-gray-100 bg-gray-50/60 p-3">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1.5 font-medium text-gray-700">
              <FiStar className="text-[#8a1538]" /> Wallet points
            </span>
            <span className="font-semibold text-gray-900">
              {walletPoints} pts
            </span>
          </div>
          {canRedeem ? (
            <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={useRedeem}
                onChange={(e) => setUseRedeem(e.target.checked)}
                className="h-4 w-4 accent-[#8a1538]"
              />
              Use {useRedeem ? redeemPoints : walletPoints} points (৳
              {useRedeem ? redeemPoints : walletPoints} off)
            </label>
          ) : (
            <p className="mt-1 text-xs text-gray-500">
              Collect {minRedeemPoints} points to start redeeming (
              {Math.max(0, minRedeemPoints - walletPoints)} to go).
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default ReferralAndPointsBox;
