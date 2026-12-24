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
import { Seal, taka } from "@/Components/CartComponents/CartView";
import cart from "@/Components/CartComponents/CartView.module.css";
import form from "@/Components/ReusableComponents/CheckoutPageComponents/Checkout.module.css";
import { displayFont } from "@/utils/displayFont";
import { useEffect, useState, useTransition } from "react";
import { FiAlertCircle, FiCheck, FiCopy } from "react-icons/fi";
import { IoLogoWhatsapp } from "react-icons/io5";
import styles from "./OrderSuccess.module.css";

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
      className={`${cart.pill} inline-flex shrink-0`}
    >
      <span className={cart.pillIcon}>
        {isCopied ? <FiCheck aria-hidden /> : <FiCopy aria-hidden />}
      </span>
      {isCopied ? "Copied" : "Copy"}
    </button>
  );
};

/** The account details for whichever method is selected. */
const MethodDetails = ({ method }: { method: ManualPaymentMethod }) => {
  if (isWalletMethod(method)) {
    return (
      <div className={styles.account}>
        <div className="flex flex-wrap items-center justify-between gap-3 px-[18px] py-4">
          <div className="min-w-0">
            <p className="m-0 text-sm leading-5 text-[#6d5a60]">
              {method.label} merchant number
            </p>
            <p className="m-0 mt-1 text-[22px] font-semibold tabular-nums leading-7 text-[#2b1016]">
              {method.number}
            </p>
          </div>
          <CopyButton
            value={method.numberPlain}
            ariaLabel={`Copy ${method.label} merchant number`}
          />
        </div>
        {/* The single most expensive mistake a customer can make here. */}
        <p className={styles.warning}>
          This is a merchant number. Choose{" "}
          <strong>&ldquo;{method.actionLabel}&rdquo;</strong> in the{" "}
          {`${method.label} app`}, not &ldquo;Send Money&rdquo;.
        </p>
      </div>
    );
  }

  const rows = [
    ["Account name", method.accountName],
    ["Account no.", method.accountNumber],
    ["Bank", method.bankName],
    ["Branch", method.branch],
  ];

  return (
    <div className={styles.account}>
      <div className="flex flex-wrap items-start justify-between gap-3 px-[18px] py-4">
        <dl className="m-0 min-w-0 space-y-1.5 text-[15px] leading-6">
          {rows.map(([label, value]) => (
            <div key={label} className="flex gap-3">
              <dt className="w-[104px] shrink-0 font-normal text-[#6d5a60]">
                {label}
              </dt>
              <dd className="m-0 break-all font-semibold tabular-nums text-[#2b1016]">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <CopyButton
          value={method.accountNumber}
          ariaLabel="Copy bank account number"
        />
      </div>
      <p className={styles.warning}>
        Transfer from any bank using <strong>NPSB</strong>, and put your order
        number in the reference field.
      </p>
    </div>
  );
};

const labelClass =
  "mb-2 block text-[15px] font-semibold leading-6 text-[#3a0b1a]";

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

  const whatsappButton = whatsappLink ? (
    <a
      href={whatsappLink}
      target="_blank"
      rel="noopener noreferrer"
      className={`${cart.pill} ${styles.whatsapp} inline-flex`}
    >
      <span className={cart.pillIcon}>
        <IoLogoWhatsapp className="text-xl" aria-hidden />
      </span>
      Send on WhatsApp
    </a>
  ) : null;

  return (
    <section aria-labelledby="advance-payment-heading" className={form.card}>
      <div className={form.part}>
        <h2
          id="advance-payment-heading"
          className={`${displayFont.className} m-0 text-[23px] font-semibold leading-tight text-[#5f0e27]`}
        >
          Want to pay in advance?
        </h2>
        <p className="m-0 mt-2 text-[15px] leading-6 text-[#5c474e]">
          This is optional. Your order is already placed and you can still pay
          on delivery.
        </p>

        {/* Doubles as the form's payment method, so choosing how to pay and
            reporting how you paid can never disagree. */}
        <div
          role="group"
          aria-label="Payment method"
          className="mt-5 flex flex-wrap gap-2.5"
        >
          {MANUAL_PAYMENT_METHODS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              aria-pressed={entry.id === methodId}
              onClick={() => {
                setMethodId(entry.id);
                // The previous account number belongs to a different kind of
                // account and would fail validation against the new method.
                setAccountNumber("");
                setResult(null);
              }}
              className={styles.method}
            >
              <i aria-hidden style={{ backgroundColor: entry.color }} />
              {entry.label}
            </button>
          ))}
        </div>

        <div className="mt-4">
          <MethodDetails method={method} />
        </div>

        <details className={`${styles.steps} mt-2`}>
          <summary>
            How to pay, step by step
            <svg
              viewBox="0 0 12 8"
              width="12"
              height="8"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="m1.5 1.5 4.5 4.5 4.5-4.5" />
            </svg>
          </summary>
          <ol className="m-0 list-decimal space-y-2 pb-2 pl-5 text-[15px] leading-6 text-[#4a3d41]">
            {method.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
            {orderId ? (
              <li>
                Your order number is{" "}
                <span className="font-semibold text-[#2b1016]">{orderId}</span>.
              </li>
            ) : null}
          </ol>
        </details>
      </div>

      {/* ── Report the payment ────────────────────────────────────────────── */}
      <div className={form.part}>
        {isSubmitted ? (
          <div role="status" className={form.note}>
            <span aria-hidden className={form.noteIcon}>
              <FiCheck className="text-xl" />
            </span>
            <p className="m-0 text-base font-semibold leading-6 text-[#3a0b1a]">
              Payment details received
              <span className="mt-0.5 block text-[15px] font-normal text-[#5c474e]">
                We are checking it against our account and will confirm it
                shortly. If anything does not match, we will call you.
              </span>
            </p>
          </div>
        ) : orderId ? (
          <form onSubmit={handleSubmit} noValidate>
            <h3
              className={`${displayFont.className} m-0 text-xl font-semibold leading-tight text-[#5f0e27]`}
            >
              Already paid by {method.label}?
            </h3>

            <div className="mt-4 grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
              <div>
                <label htmlFor="advance-account-number" className={labelClass}>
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
                  aria-invalid={errorField === "accountNumber"}
                  aria-describedby="advance-account-hint"
                  className={form.field}
                />
                <p
                  id="advance-account-hint"
                  className="m-0 mt-1.5 text-sm leading-5 text-[#6d5a60]"
                >
                  {method.payerFieldHint}
                </p>
              </div>

              <div>
                <label htmlFor="advance-transaction-id" className={labelClass}>
                  {isWalletMethod(method)
                    ? "Transaction ID (TrxID)"
                    : "Reference number"}
                </label>
                <input
                  id="advance-transaction-id"
                  name="transactionId"
                  type="text"
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={
                    isWalletMethod(method)
                      ? "e.g. 9F7A2B1C4D"
                      : "e.g. NPSB123456"
                  }
                  value={transactionId}
                  onChange={(event) =>
                    setTransactionId(event.target.value.toUpperCase())
                  }
                  disabled={isPending}
                  aria-invalid={errorField === "transactionId"}
                  className={form.field}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="advance-amount" className={labelClass}>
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
                  aria-invalid={errorField === "amount"}
                  className={form.field}
                />
                {/* What they might have sent. Tapping one fills the field. */}
                {quickAmounts.length ? (
                  <div className="mt-2.5 flex flex-wrap gap-2.5">
                    {quickAmounts.map((quick) => (
                      <button
                        key={quick.label}
                        type="button"
                        aria-pressed={amount === String(quick.value)}
                        onClick={() => setAmount(String(quick.value))}
                        disabled={isPending}
                        className={styles.amount}
                      >
                        {quick.label}
                        <span className="font-semibold tabular-nums text-[#7a1232]">
                          {taka(quick.value)}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            {result && !result.ok ? (
              <p
                role="alert"
                className="m-0 mt-4 flex items-start gap-2 text-[15px] leading-6 text-[#b42020]"
              >
                <FiAlertCircle className="mt-1 shrink-0" aria-hidden />
                {result.message}
              </p>
            ) : null}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="submit"
                disabled={isPending}
                className={`${cart.main} menu-arrow-host inline-flex pl-7`}
              >
                {isPending ? "Sending" : "Send payment details"}
                <Seal />
              </button>
              {whatsappButton}
            </div>
          </form>
        ) : (
          // No order id means nothing to attach a payment to, so the form would
          // only collect details we could not act on. WhatsApp still reaches us.
          whatsappButton
        )}
      </div>
    </section>
  );
};

export default AdvancePaymentCard;
