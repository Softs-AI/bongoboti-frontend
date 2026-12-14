"use server";

import { SERVER_BASE_URL } from "@/environment/environment";

/**
 * Submits a customer's manual bKash/Nagad payment details to the API.
 *
 * Runs on the server so the form posts to this origin rather than exposing the
 * API host in the network tab, and so the same validation runs whether or not
 * the browser's JavaScript did its job. The API validates all of this again —
 * this layer exists to give a fast, specific error next to the field, not to be
 * the only gate.
 */

export type AdvancePaymentSubmitState = {
  ok: boolean;
  message: string;
  /** Which field to highlight, when the failure belongs to one. */
  field?: "paymentMethod" | "accountNumber" | "transactionId" | "amount";
};

export interface AdvancePaymentInput {
  orderId: string;
  paymentMethod: string;
  accountNumber: string;
  transactionId: string;
  amount: number | string;
}

// Loose on purpose: a bKash/Nagad TrxID is alphanumeric, a bank's NPSB
// reference can carry dashes or slashes. The API validates this again.
const TRANSACTION_ID_PATTERN = /^[A-Za-z0-9/-]{4,40}$/;

/** A bank account number, for NPSB transfers. Lengths vary by bank. */
const BANK_ACCOUNT_PATTERN = /^[A-Za-z0-9-]{6,25}$/;

/** `01712345678`, `+8801712345678` and `880 1712-345678` are the same number. */
const normalizeMobileNumber = (value: string): string | null => {
  const digits = value.replace(/\D/g, "");
  // Strip the country code first, then restore the leading zero it replaced.
  // Doing only one of the two turns `+8801712345678` into `1712345678`, which
  // is a valid number wearing the wrong shape.
  const withoutCountryCode = digits.startsWith("880")
    ? digits.slice(3)
    : digits;
  const local = withoutCountryCode.startsWith("0")
    ? withoutCountryCode
    : `0${withoutCountryCode}`;

  return /^01[3-9]\d{8}$/.test(local) ? local : null;
};

export async function submitAdvancePaymentAction(
  input: AdvancePaymentInput,
): Promise<AdvancePaymentSubmitState> {
  const orderId = String(input?.orderId ?? "").trim();
  const paymentMethod = String(input?.paymentMethod ?? "")
    .trim()
    .toLowerCase();
  const rawAccount = String(input?.accountNumber ?? "").trim();
  const transactionId = String(input?.transactionId ?? "")
    .trim()
    .toUpperCase();
  const amount = Number(input?.amount);

  if (!orderId) {
    return { ok: false, message: "We could not read your order ID." };
  }

  const isBankTransfer = paymentMethod === "bank";

  if (!isBankTransfer && paymentMethod !== "bkash" && paymentMethod !== "nagad") {
    return {
      ok: false,
      message: "Choose how you paid.",
      field: "paymentMethod",
    };
  }

  // A wallet payment comes from a mobile number, an NPSB transfer from a bank
  // account. Checking one against the other's shape rejects valid input.
  let accountNumber: string;

  if (isBankTransfer) {
    const trimmedAccount = rawAccount.replace(/\s/g, "");
    if (!BANK_ACCOUNT_PATTERN.test(trimmedAccount)) {
      return {
        ok: false,
        message: "Enter the bank account number you transferred from.",
        field: "accountNumber",
      };
    }
    accountNumber = trimmedAccount;
  } else {
    const normalizedMobile = normalizeMobileNumber(rawAccount);
    if (!normalizedMobile) {
      return {
        ok: false,
        message: "Enter the 11 digit number you paid from.",
        field: "accountNumber",
      };
    }
    accountNumber = normalizedMobile;
  }

  if (!TRANSACTION_ID_PATTERN.test(transactionId)) {
    return {
      ok: false,
      message: isBankTransfer
        ? "Enter the transaction or reference number of your transfer."
        : "Enter the transaction ID exactly as your app shows it.",
      field: "transactionId",
    };
  }

  if (!Number.isFinite(amount) || amount < 1) {
    return {
      ok: false,
      message: "Enter the amount you sent.",
      field: "amount",
    };
  }

  try {
    const response = await fetch(`${SERVER_BASE_URL}/advance-payments/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId,
        paymentMethod,
        accountNumber,
        transactionId,
        amount,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        ok: false,
        message:
          data?.message ??
          "We could not save your payment details. Please try again.",
      };
    }

    return {
      ok: true,
      message:
        data?.message ??
        "Payment details received. We will confirm it shortly.",
    };
  } catch {
    // A timeout or a refused connection. The customer has already sent real
    // money at this point, so the fallback has to be a way to reach a human.
    return {
      ok: false,
      message:
        "We could not reach our server. Please send your transaction ID on WhatsApp instead.",
    };
  }
}
