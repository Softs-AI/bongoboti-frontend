"use client";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ROUTES } from "@/Routes";
import {
  getUserDashboardDetailsApi,
  getUserDetailsApi,
  updatePasswordApi,
} from "@/services/userServices";
import { getMyWalletApi } from "@/services/walletServices";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { signOut } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ReactNode, useState } from "react";
import { toast } from "react-hot-toast";
import { IconType } from "react-icons";
import {
  FiCalendar,
  FiCheckCircle,
  FiCopy,
  FiDroplet,
  FiEdit2,
  FiEye,
  FiEyeOff,
  FiGift,
  FiHash,
  FiLock,
  FiLogOut,
  FiMail,
  FiMapPin,
  FiPhone,
  FiShield,
  FiShoppingBag,
  FiStar,
  FiUser,
} from "react-icons/fi";
import { formatTaka } from "../OrdersPageComponents/orderDisplay";

const DEFAULT_AVATAR =
  "https://png.pngtree.com/element_our/20190604/ourmid/pngtree-user-avatar-boy-image_1482937.jpg";

const SIGN_UP_LABEL: Record<string, string> = {
  google: "Google",
  credentials: "Email & password",
  none: "Phone number",
};

const SENSITIVITY_LABEL: Record<string, string> = {
  none: "Not sensitive",
  mild: "Mildly sensitive",
  high: "Very sensitive",
};

const titleCase = (value?: string) =>
  (value ?? "")
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");

const formatDate = (value?: string | Date | null, withYear = true) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        ...(withYear ? { year: "numeric" } : {}),
      })
    : "";

/** "2 years 3 months" style membership length. */
const memberFor = (createdAt?: string | Date) => {
  if (!createdAt) return "";
  const start = new Date(createdAt);
  const now = new Date();
  let months =
    (now.getFullYear() - start.getFullYear()) * 12 +
    (now.getMonth() - start.getMonth());
  if (now.getDate() < start.getDate()) months -= 1;
  if (months < 1) return "Joined this month";
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return [
    years ? `${years} ${years === 1 ? "year" : "years"}` : "",
    rest ? `${rest} ${rest === 1 ? "month" : "months"}` : "",
  ]
    .filter(Boolean)
    .join(" ");
};

/* ------------------------------ building blocks ------------------------------ */

const Card = ({
  title,
  icon: Icon,
  action,
  children,
  className = "",
}: {
  title: string;
  icon: IconType;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) => (
  <section
    className={`rounded-2xl border border-gray-100 bg-white p-5 shadow-sm ${className}`}
  >
    <div className="mb-4 flex items-center justify-between gap-2">
      <h2 className="flex items-center gap-2 font-semibold text-gray-900">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#8a1538]/10 text-[#8a1538]">
          <Icon />
        </span>
        {title}
      </h2>
      {action}
    </div>
    {children}
  </section>
);

const Field = ({
  icon: Icon,
  label,
  value,
  empty = "Not added",
}: {
  icon: IconType;
  label: string;
  value?: ReactNode;
  empty?: string;
}) => (
  <div className="flex items-start gap-3 rounded-xl bg-gray-50/70 px-3 py-2.5">
    <Icon className="mt-0.5 shrink-0 text-gray-400" />
    <div className="min-w-0">
      <p className="text-xs text-gray-500">{label}</p>
      {value ? (
        <p className="break-words text-sm font-medium text-gray-900">{value}</p>
      ) : (
        <p className="text-sm italic text-gray-400">{empty}</p>
      )}
    </div>
  </div>
);

const EditLink = ({ label = "Edit" }: { label?: string }) => (
  <Link
    href={ROUTES.DASHBOARD.PROFILE}
    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#8a1538] hover:bg-[#8a1538]/10"
  >
    <FiEdit2 /> {label}
  </Link>
);

const PasswordInput = ({
  id,
  label,
  value,
  onChange,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
}) => {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-gray-600">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 pr-10 text-base outline-none transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20 md:text-sm"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:text-gray-700"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <FiEyeOff /> : <FiEye />}
        </button>
      </div>
    </div>
  );
};

/* ---------------------------------- page ---------------------------------- */

const AccountPageOverview = ({ accessToken }: { accessToken: string }) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const enabled = Boolean(accessToken);

  const userQuery = getUserDetailsApi();
  const { data: userData, isLoading } = useQuery(userQuery.getKey(), userQuery.api, {
    enabled,
    refetchOnWindowFocus: false,
  });
  const summaryQuery = getUserDashboardDetailsApi();
  const { data: summaryData } = useQuery(summaryQuery.getKey(), summaryQuery.api, {
    enabled,
    refetchOnWindowFocus: false,
  });
  const walletQuery = getMyWalletApi();
  const { data: walletData } = useQuery(walletQuery.getKey(), walletQuery.api, {
    enabled,
    refetchOnWindowFocus: false,
  });

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const { api: updatePassword } = updatePasswordApi();
  const { mutate: savePassword, isLoading: isSavingPassword } = useMutation(
    updatePassword,
    {
      onSuccess: (res: any) => {
        toast.success(res?.message ?? "Password updated");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setShowPasswordForm(false);
        queryClient.invalidateQueries({ queryKey: ["getUserDetailsApi"] });
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message ?? "Could not update password");
      },
    },
  );

  const user = userData?.result;
  const summary = summaryData?.result?.summery;
  const wallet = walletData?.result;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-44 animate-pulse rounded-2xl bg-gray-100" />
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="h-64 animate-pulse rounded-2xl bg-gray-100" />
          <div className="h-64 animate-pulse rounded-2xl bg-gray-100" />
        </div>
      </div>
    );
  }
  if (!user) {
    return (
      <p className="font-normal text-sm text-red-600">
        Could not load your account. Please refresh the page.
      </p>
    );
  }

  const avatar = user.profilePicture
    ? user.profilePicture.includes("https")
      ? user.profilePicture
      : generateProductImage(user.profilePicture)
    : DEFAULT_AVATAR;

  // Same fields the Profile page asks for, so the two percentages agree.
  const completenessChecks = [
    user.name,
    user.mobileNumber,
    user.deliveryAddress,
    user.division,
    user.district,
    user.dateOfBirth,
  ];
  const completeness = Math.round(
    (completenessChecks.filter(Boolean).length / completenessChecks.length) * 100,
  );

  const hasPassword = Boolean(user.hasPassword);
  const signUpLabel = SIGN_UP_LABEL[user.signUpMethod ?? ""] ?? titleCase(user.signUpMethod) ?? "—";
  const referralCode = wallet?.referralCode ?? user.referralCode;

  const submitPassword = () => {
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords don't match");
      return;
    }
    if (hasPassword && !currentPassword) {
      toast.error("Enter your current password");
      return;
    }
    savePassword({
      email: user.email || user.mobileNumber,
      oldPassword: currentPassword,
      newPassword,
    });
  };

  const copyCode = async () => {
    if (!referralCode) return;
    try {
      await navigator.clipboard.writeText(referralCode);
      toast.success("Referral code copied");
    } catch {
      toast.error("Could not copy");
    }
  };

  const logout = () => {
    document.cookie = `GMK=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
    signOut();
    router.push(ROUTES.HOME);
  };

  return (
    <div className="space-y-5 font-normal">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#8a1538] via-[#891734] to-[#6b0c24] p-5 text-white shadow-md md:p-6">
        <div className="pointer-events-none absolute -right-10 -top-12 h-48 w-48 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-16 right-24 h-40 w-40 rounded-full bg-white/5" />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <Image
              src={avatar}
              alt={user.name}
              width={88}
              height={88}
              className="h-20 w-20 rounded-full object-cover ring-4 ring-white/30 md:h-[88px] md:w-[88px]"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-xl font-bold md:text-2xl">{user.name}</h1>
                {user.isSuspended ? (
                  <span className="rounded-full bg-rose-500/90 px-2 py-0.5 text-[11px] font-semibold">
                    Suspended
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-semibold">
                    <FiCheckCircle /> Active
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-sm text-white/80">
                Bongoboti member since {formatDate(user.createdAt)}
              </p>
              <p className="text-xs text-white/60">{memberFor(user.createdAt)}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 md:min-w-[340px]">
            {[
              { label: "Orders", value: summary?.totalOrderCount ?? user.totalOrderCount ?? 0 },
              { label: "Spent", value: formatTaka(summary?.deliveredOrderAmount ?? user.totalCompletedOrderAmount) },
              { label: "Points", value: wallet?.walletPoints ?? user.walletPoints ?? 0 },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl bg-white/15 px-3 py-2.5 text-center backdrop-blur">
                <p className="text-lg font-bold leading-tight">{stat.value}</p>
                <p className="text-[11px] text-white/75">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Profile completeness */}
        <div className="relative mt-5 rounded-xl bg-black/10 px-4 py-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-white/90">
              Profile {completeness}% complete
            </span>
            {completeness < 100 && (
              <Link href={ROUTES.DASHBOARD.PROFILE} className="font-semibold underline-offset-2 hover:underline">
                Complete it →
              </Link>
            )}
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-white/20">
            <div
              className="h-1.5 rounded-full bg-white transition-all"
              style={{ width: `${completeness}%` }}
            />
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Account information */}
        <Card title="Account information" icon={FiUser} action={<EditLink />}>
          <div className="grid gap-2 sm:grid-cols-2">
            <Field icon={FiUser} label="Full name" value={user.name} />
            <Field icon={FiPhone} label="Mobile number" value={user.mobileNumber} />
            <Field icon={FiMail} label="Email" value={user.email} />
            <Field
              icon={FiCalendar}
              label="Birthday"
              value={formatDate(user.dateOfBirth, false)}
            />
            <Field icon={FiShield} label="Signed up with" value={signUpLabel} />
            <Field
              icon={FiHash}
              label="Customer ID"
              value={<span className="font-mono text-xs">{user._id.slice(-8).toUpperCase()}</span>}
            />
          </div>
        </Card>

        {/* Delivery address */}
        <Card title="Delivery address" icon={FiMapPin} action={<EditLink />}>
          {user.deliveryAddress ? (
            <div className="rounded-xl border border-dashed border-[#8a1538]/30 bg-[#8a1538]/5 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#8a1538]">
                Default address
              </p>
              <p className="mt-1 font-medium text-gray-900">{user.name}</p>
              <p className="text-sm text-gray-700">{user.deliveryAddress}</p>
              <p className="text-sm text-gray-500">
                {[user.district, user.division, user.zipCode].filter(Boolean).join(", ")}
              </p>
              {user.mobileNumber && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-gray-600">
                  <FiPhone className="text-gray-400" /> {user.mobileNumber}
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-gray-200 p-6 text-center">
              <p className="text-sm text-gray-500">No delivery address saved yet.</p>
              <Link
                href={ROUTES.DASHBOARD.PROFILE}
                className="mt-2 inline-block text-sm font-semibold text-[#8a1538] hover:underline"
              >
                Add an address
              </Link>
            </div>
          )}
          <p className="mt-3 text-xs text-gray-400">
            Saving an address fills in checkout for you automatically.
          </p>
        </Card>


        {/* Rewards */}
        <Card
          title="Rewards"
          icon={FiStar}
          action={
            <Link
              href={ROUTES.DASHBOARD.WALLET}
              className="rounded-lg px-2 py-1 text-xs font-semibold text-[#8a1538] hover:bg-[#8a1538]/10"
            >
              View wallet →
            </Link>
          }
        >
          <div className="grid gap-2 sm:grid-cols-2">
            <Field
              icon={FiStar}
              label="Wallet points"
              value={`${wallet?.walletPoints ?? 0} pts = ${formatTaka(wallet?.walletPoints ?? 0)}`}
            />
            <Field
              icon={FiShoppingBag}
              label="Delivered orders"
              value={`${summary?.deliveredOrderCount ?? user.totalCompletedOrderCount ?? 0}`}
              empty="0"
            />
          </div>
          {referralCode && (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-gray-100 p-3">
              <div>
                <p className="flex items-center gap-1.5 text-xs text-gray-500">
                  <FiGift /> Your referral code
                </p>
                <p className="font-mono text-lg font-bold tracking-[0.25em] text-gray-900">
                  {referralCode}
                </p>
              </div>
              <button
                type="button"
                onClick={copyCode}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8a1538] px-3 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                <FiCopy /> Copy
              </button>
            </div>
          )}
          {wallet?.hasUsedReferralCode && (
            <p className="mt-2 text-xs text-gray-500">
              You joined with referral code{" "}
              <span className="font-mono font-semibold">{wallet.referralCodeUsed}</span>.
            </p>
          )}
        </Card>
      </div>

      {/* Security */}
      <Card title="Login & security" icon={FiLock}>
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="text-sm">
            <p className="font-medium text-gray-900">Password</p>
            <p className="text-gray-500">
              {hasPassword
                ? "Your account is protected with a password."
                : `You sign in with ${signUpLabel.toLowerCase()}. Set a password to also sign in with your phone or email.`}
            </p>
          </div>
          {!showPasswordForm && (
            <button
              type="button"
              onClick={() => setShowPasswordForm(true)}
              className="shrink-0 rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-[#8a1538] hover:text-[#8a1538]"
            >
              {hasPassword ? "Change password" : "Set a password"}
            </button>
          )}
        </div>

        {showPasswordForm && (
          <form
            className="mt-4 grid gap-3 rounded-xl bg-gray-50/70 p-4 md:grid-cols-3"
            onSubmit={(e) => {
              e.preventDefault();
              submitPassword();
            }}
          >
            {hasPassword && (
              <PasswordInput
                id="currentPassword"
                label="Current password"
                value={currentPassword}
                onChange={setCurrentPassword}
                autoComplete="current-password"
              />
            )}
            <PasswordInput
              id="newPassword"
              label="New password"
              value={newPassword}
              onChange={setNewPassword}
              autoComplete="new-password"
            />
            <PasswordInput
              id="confirmPassword"
              label="Confirm new password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              autoComplete="new-password"
            />
            <div className="flex items-center gap-2 md:col-span-3">
              <button
                type="submit"
                disabled={isSavingPassword}
                className="rounded-xl bg-[#8a1538] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
              >
                {isSavingPassword ? "Saving…" : "Save password"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPasswordForm(false);
                  setCurrentPassword("");
                  setNewPassword("");
                  setConfirmPassword("");
                }}
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-gray-500 hover:text-gray-800"
              >
                Cancel
              </button>
              <span className="ml-auto hidden text-xs text-gray-400 md:inline">
                At least 6 characters
              </span>
            </div>
          </form>
        )}

        <div className="mt-5 flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Last updated {formatDate(user.updatedAt)}
          </p>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
          >
            <FiLogOut /> Log out of this device
          </button>
        </div>
      </Card>
    </div>
  );
};

export default AccountPageOverview;
