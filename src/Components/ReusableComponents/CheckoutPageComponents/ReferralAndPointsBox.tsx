import { ReferralAndPoints } from "@/hooks/useReferralAndPoints";
import styles from "./Checkout.module.css";

/** What came of trying a code, under its field. */
export const CodeMessage = ({
  text,
  isError,
}: {
  text: string;
  isError: boolean;
}) => (
  <p
    role="status"
    className={`m-0 pl-[18px] pt-1.5 text-sm leading-5 empty:hidden ${
      isError ? "text-[#ffc9c4]" : "text-[#f3d9a4]"
    }`}
  >
    {text}
  </p>
);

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
  const canApply = referralInput.length === 6 && !isCheckingReferral;
  const pointsToUse = useRedeem ? redeemPoints : walletPoints;

  return (
    <>
      <div>
        {linkedReferrerName ? (
          <p className={`${styles.points} m-0 leading-6`}>
            You joined with{" "}
            <span className="font-semibold text-[#f9e7c4]">
              {linkedReferrerName}
            </span>
            &apos;s referral, so they earn points on this order too.
          </p>
        ) : appliedReferral ? (
          <div className={styles.code}>
            <span className="min-w-0 flex-1 truncate text-[15px] font-medium text-[#f9e7c4]">
              {appliedReferral.code}, {appliedReferral.percent}% off
            </span>
            <button
              type="button"
              onClick={removeReferral}
              aria-label="Remove referral code"
              className={styles.apply}
            >
              Remove
            </button>
          </div>
        ) : (
          <form
            className={styles.code}
            onSubmit={(e) => {
              e.preventDefault();
              if (canApply) applyReferral();
            }}
          >
            <input
              type="text"
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              maxLength={6}
              id="referralCode"
              name="referralCode"
              aria-label="Referral code"
              placeholder="Referral code"
              value={referralInput}
              onChange={(e) =>
                setReferralInput(
                  e.target.value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase(),
                )
              }
            />
            <button
              type="submit"
              disabled={!canApply}
              aria-label="Apply referral code"
              className={styles.apply}
            >
              {isCheckingReferral ? "Checking" : "Apply"}
            </button>
          </form>
        )}
        <CodeMessage
          text={
            referralBlockedByCoupon
              ? "A referral code can't be combined with a coupon. Remove the coupon to use it."
              : (referralMessage?.text ?? "")
          }
          isError={referralBlockedByCoupon || Boolean(referralMessage?.isError)}
        />
      </div>

      {isLoggedIn ? (
        <div className={styles.points}>
          <div className="flex items-center justify-between gap-4">
            <span>Wallet points</span>
            <span className="font-semibold tabular-nums text-[#f9e7c4]">
              {walletPoints}
            </span>
          </div>
          {canRedeem ? (
            <label className="mt-1 flex min-h-[44px] cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={useRedeem}
                onChange={(e) => setUseRedeem(e.target.checked)}
                className="h-5 w-5 accent-[#d9b26a]"
              />
              Use {pointsToUse} points (৳{pointsToUse} off)
            </label>
          ) : (
            <p className="m-0 mt-1 text-sm leading-5 text-[#eccdd4]">
              Collect {minRedeemPoints} points to start redeeming (
              {Math.max(0, minRedeemPoints - walletPoints)} to go).
            </p>
          )}
        </div>
      ) : null}
    </>
  );
};

export default ReferralAndPointsBox;
