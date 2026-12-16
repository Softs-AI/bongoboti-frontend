"use client";

import {
  submitAdvancePaymentAction,
  type AdvancePaymentSubmitState,
} from "@/actions/advancePayment";
import {
  isWalletMethod,
  MANUAL_PAYMENT_METHODS,
  ManualPaymentMethod,
  ManualPaymentMethodId,
} from "@/config/payment";
import { useContactInfo } from "@/hooks/useContactInfo";
import { whatsappHref } from "@/utils/contactInfo";
import { useEffect, useState, useTransition } from "react";
import { FiAlertCircle, FiCheck, FiCopy } from "react-icons/fi";
import { IoLogoWhatsapp } from "react-icons/io5";

/**
 * Offers bKash / Nagad / bank (NPSB) details so a customer can pay the delivery
 * charge, or the whole order, in advance instead of on delivery — and lets them
 * report the transaction so it can be matched against our accounts.
 *
 * Deliberately framed as optional. The order is already placed and payable on
 * delivery; this is a convenience, not a demand, and the wording has to make
 * that obvious or it reads as "your order is not confirmed until you pay".
 *
 * The bKash and Nagad numbers are merchant accounts, so the card says
 * "Payment, not Send Money" wherever the number appears. A Send Money to a
 * merchant number either fails outright or lands somewhere we cannot reconcile,
 * and the customer only finds out after the money has gone.
 *
 * Numbers are copied without formatting — pasting `01XXX-XXXXXX` into a banking
 * app is a failed payment.
 *
 * Nothing submitted here is treated as paid. It lands in the admin panel as a
 * pending claim and someone confirms it against the real statement, so the
 * confirmation wording promises review, never credit.
 */

interface Props {
  orderId?: string;
  deliveryCharge?: number;
  totalAmount?: number;
}

const taka = (value: number) => `৳${value.toLocaleString("en-US")}`;

/** Remembers that this order was already reported, so a reload or a second
 * visit to the success page does not invite a duplicate submission. */
const storageKey = (orderId: string) => `gmk-advance-payment:${orderId}`;

const CopyButton = ({
  value,
  ariaLabel,
}: {
  value: string;
  ariaLabel: string;
}) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setIsCopied(true);
      window.setTimeout(() => setIsCopied(false), 2000);
    } catch {
      // Clipboard access can be refused (insecure context, permissions). The
      // number is on screen either way, so there is nothing to recover from.
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={ariaLabel}
      className="flex shrink-0 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-xs font-semibold text-gray-700 transition hover:border-gray-400 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      {isCopied ? (
        <>
          <FiCheck className="text-sm text-green-600" aria-hidden="true" />
          Copied
        </>
      ) : (
        <>
          <FiCopy className="text-sm" aria-hidden="true" />
          Copy
        </>
      )}
    </button>
  );
};

/** The account details for whichever method is selected. */
const MethodDetails = ({ method }: { method: ManualPaymentMethod }) => {
  if (isWalletMethod(method)) {
    return (
      <div
        className="rounded-xl border bg-white p-3"
        style={{ borderColor: `${method.color}33` }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
              {method.label} merchant number
            </p>
            <p className="mt-0.5 font-mono text-[17px] font-bold tabular-nums text-gray-900">
              {method.number}
            </p>
          </div>
          <CopyButton
            value={method.numberPlain}
            ariaLabel={`Copy ${method.label} merchant number`}
          />
        </div>

        {/* The single most expensive mistake a customer can make here. */}
        <p
          className="mt-2.5 flex items-start gap-1.5 rounded-lg px-2.5 py-2 text-[12px] font-semibold leading-4"
          style={{ backgroundColor: `${method.color}14`, color: method.color }}
        >
          <FiAlertCircle className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            This is a merchant number — choose{" "}
            <strong>&ldquo;{method.actionLabel}&rdquo;</strong> in the{" "}
            {`${method.label} app`}, not &ldquo;Send Money&rdquo;.
          </span>
        </p>
      </div>
    );
  }

  return (
    <div
      className="rounded-xl border bg-white p-3"
      style={{ borderColor: `${method.color}33` }}
    >
      <div className="flex items-start justify-between gap-3">
        <dl className="min-w-0 space-y-1 text-[13px]">
          <div className="flex gap-2">
            <dt className="w-[92px] shrink-0 text-gray-500">Account name</dt>
            <dd className="font-semibold text-gray-900">
              {method.accountName}
            </dd>
          </div>
          <div className="flex gap-2">
            <dt className="w-[92px] shrink-0 text-gray-500">Account no.</dt>
            <dd className="font-mono font-bold tabular-nums text-gray-900">
              {method.accountNumber}
            </dd>
          </div>
          <div className="flex gap-2">
            <dt className="w-[92px] shrink-0 text-gray-500">Bank</dt>
            <dd className="font-semibold text-gray-900">{method.bankName}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="w-[92px] shrink-0 text-gray-500">Branch</dt>
            <dd className="font-semibold text-gray-900">{method.branch}</dd>
          </div>
        </dl>
        <CopyButton
          value={method.accountNumber}
          ariaLabel="Copy bank account number"
        />
      </div>

      <p
        className="mt-2.5 flex items-start gap-1.5 rounded-lg px-2.5 py-2 text-[12px] font-semibold leading-4"
        style={{ backgroundColor: `${method.color}14`, color: method.color }}
      >
        <FiAlertCircle className="mt-0.5 shrink-0" aria-hidden="true" />
        <span>
          Transfer from any bank using <strong>NPSB</strong>, and put your Order
          ID in the reference field.
        </span>
      </p>
    </div>
  );
};

const fieldClasses = (hasError: boolean) =>
  `w-full rounded-lg border bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 ${
    hasError
      ? "border-red-400 focus:ring-red-300"
      : "border-gray-200 focus:ring-primary/40"
  }`;

const AdvancePaymentCard = ({
  orderId,
  deliveryCharge,
  totalAmount,
}: Props) => {
  const [methodId, setMethodId] = useState<ManualPaymentMethodId>("bkash");
  // Support WhatsApp: admin → Shop Settings.
  const contact = useContactInfo();
  const [accountNumber, setAccountNumber] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [amount, setAmount] = useState("");

  const [result, setResult] = useState<AdvancePaymentSubmitState | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  const method =
    MANUAL_PAYMENT_METHODS.find((entry) => entry.id === methodId) ??
    MANUAL_PAYMENT_METHODS[0];

  // Read after mount rather than during render: localStorage does not exist on
  // the server, and seeding state from it would hydrate to a different tree.
  useEffect(() => {
    if (!orderId) return;
    try {
      if (window.localStorage.getItem(storageKey(orderId))) {
        setIsSubmitted(true);
      }
    } catch {
      // Private mode, or storage disabled. The form simply shows again.
    }
  }, [orderId]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!orderId || isPending) return;

    startTransition(async () => {
      const response = await submitAdvancePaymentAction({
        orderId,
        paymentMethod: methodId,
        accountNumber,
        transactionId,
        amount,
      });

      setResult(response);

      if (response.ok) {
        setIsSubmitted(true);
        try {
          window.localStorage.setItem(storageKey(orderId), "1");
        } catch {
          // Not being able to remember it only risks a duplicate submission,
          // which the API rejects on the transaction ID anyway.
        }
      }
    });
  };

  const whatsappLink = whatsappHref(
    contact,
    orderId
      ? `Hello, I have paid in advance for order ${orderId}. Here is my transaction ID: `
      : "Hello, I have paid in advance for my order. Here is my transaction ID: ",
  );

  const quickAmounts = [
    deliveryCharge ? { label: "Delivery charge", value: deliveryCharge } : null,
    totalAmount ? { label: "Full order amount", value: totalAmount } : null,
  ].filter(Boolean) as { label: string; value: number }[];

  const errorField = result && !result.ok ? result.field : undefined;

  return (
    <section
      aria-labelledby="advance-payment-heading"
      className="rounded-2xl border border-gray-200 bg-gradient-to-br from-[#faf0f2] to-white p-4 shadow-sm sm:p-5"
    >
      <h2
        id="advance-payment-heading"
        className="text-base font-bold text-gray-900"
      >
        Want to pay in advance?
      </h2>
      <p className="mt-1 text-[13px] leading-5 text-gray-600">
        Optional — your order is confirmed and you can still pay on delivery. To
        pay the delivery charge or the full amount now, use any of the options
        below.
      </p>

      {/* Method selector. Doubles as the form's payment method, so choosing how
          to pay and reporting how you paid can never disagree. */}
      <div
        role="tablist"
        aria-label="Payment method"
        className="mt-3 flex flex-wrap gap-1.5"
      >
        {MANUAL_PAYMENT_METHODS.map((entry) => {
          const isSelected = entry.id === methodId;
          return (
            <button
              key={entry.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setMethodId(entry.id);
                // The previous account number belongs to a different kind of
                // account and would fail validation against the new method.
                setAccountNumber("");
                setResult(null);
              }}
              className={`rounded-lg border px-3 py-1.5 text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${
                isSelected
                  ? "border-transparent text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:border-gray-400"
              }`}
              style={isSelected ? { backgroundColor: entry.color } : undefined}
            >
              {entry.label}
            </button>
          );
        })}
      </div>

      <div className="mt-2.5">
        <MethodDetails method={method} />
      </div>

      {/* What they might send. Tapping one fills the amount field. */}
      {quickAmounts.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {quickAmounts.map((quick) => (
            <button
              key={quick.label}
              type="button"
              onClick={() => setAmount(String(quick.value))}
              disabled={isSubmitted}
              className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-semibold text-gray-700 transition hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-default disabled:hover:border-gray-200"
            >
              {quick.label}:{" "}
              <span className="tabular-nums text-primary">
                {taka(quick.value)}
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {/* Collapsed by default so the form stays above the fold. The one warning
          that actually costs money is in the details panel, always visible. */}
      <details className="group mt-3">
        <summary className="cursor-pointer list-none text-[13px] font-semibold text-primary marker:hidden">
          <span className="group-open:hidden">How to pay, step by step ▾</span>
          <span className="hidden group-open:inline">Hide steps ▴</span>
        </summary>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[13px] leading-5 text-gray-600">
          {method.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
          {orderId ? (
            <li>
              Your Order ID is{" "}
              <span className="font-semibold text-gray-900">{orderId}</span>.
            </li>
          ) : null}
        </ol>
      </details>

      {/* ── Report the payment ────────────────────────────────────────────── */}
      {isSubmitted ? (
        <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-green-800">
            <FiCheck className="text-base" aria-hidden="true" />
            Payment details received
          </p>
          <p className="mt-1 text-[13px] leading-5 text-green-800/80">
            We are checking it against our account and will confirm it shortly.
            Nothing else is needed from you — if anything does not match, we
            will call you on your order number.
          </p>
        </div>
      ) : orderId ? (
        <form onSubmit={handleSubmit} className="mt-4" noValidate>
          <h3 className="text-sm font-bold text-gray-900">
            Already paid by {method.label}? Submit your details
          </h3>

          <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="advance-account-number"
                className="mb-1 block text-xs font-semibold text-gray-700"
              >
                {method.payerFieldLabel}
              </label>
              <input
                id="advance-account-number"
                name="accountNumber"
                type={isWalletMethod(method) ? "tel" : "text"}
                inputMode="numeric"
                autoComplete={isWalletMethod(method) ? "tel" : "off"}
                placeholder={method.payerFieldPlaceholder}
                value={accountNumber}
                onChange={(event) => setAccountNumber(event.target.value)}
                disabled={isPending}
                className={fieldClasses(errorField === "accountNumber")}
              />
              <p className="mt-1 text-[11px] text-gray-500">
                {method.payerFieldHint}
              </p>
            </div>

            <div>
              <label
                htmlFor="advance-amount"
                className="mb-1 block text-xs font-semibold text-gray-700"
              >
                Amount sent (৳)
              </label>
              <input
                id="advance-amount"
                name="amount"
                type="number"
                inputMode="numeric"
                min={1}
                step="1"
                placeholder="0"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                disabled={isPending}
                className={fieldClasses(errorField === "amount")}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="advance-transaction-id"
                className="mb-1 block text-xs font-semibold text-gray-700"
              >
                {isWalletMethod(method)
                  ? "Transaction ID (TrxID)"
                  : "Transaction / reference number"}
              </label>
              <input
                id="advance-transaction-id"
                name="transactionId"
                type="text"
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                placeholder={
                  isWalletMethod(method) ? "e.g. 9F7A2B1C4D" : "e.g. NPSB123456"
                }
                value={transactionId}
                onChange={(event) => setTransactionId(event.target.value)}
                disabled={isPending}
                className={`${fieldClasses(
                  errorField === "transactionId",
                )} font-mono uppercase tracking-wide`}
              />
            </div>
          </div>

          {result && !result.ok ? (
            <p
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-lg bg-red-50 p-2.5 text-[13px] leading-5 text-red-700"
            >
              <FiAlertCircle
                className="mt-0.5 shrink-0 text-sm"
                aria-hidden="true"
              />
              {result.message}
            </p>
          ) : null}

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60"
            >
              {isPending ? "Submitting..." : "Submit payment details"}
            </button>

            {whatsappLink ? (
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#25D366] px-4 py-2.5 text-sm font-semibold text-[#128C4A] transition hover:bg-[#25D366]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2"
              >
                <IoLogoWhatsapp className="text-base" aria-hidden="true" />
                Send on WhatsApp
              </a>
            ) : null}
          </div>
        </form>
      ) : // No order id means nothing to attach a payment to, so the form would
      // only collect details we could not act on. WhatsApp still reaches us.
      whatsappLink ? (
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 sm:w-auto"
        >
          <IoLogoWhatsapp className="text-base" aria-hidden="true" />
          Send Transaction ID on WhatsApp
        </a>
      ) : null}
    </section>
  );
};

export default AdvancePaymentCard;
