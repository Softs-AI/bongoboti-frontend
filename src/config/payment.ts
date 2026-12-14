/**
 * Manual (advance) payment details.
 *
 * Some customers prefer to pay the delivery charge — or the whole order — up
 * front rather than in cash on delivery. These are the accounts shown to them
 * for that.
 *
 * Kept here rather than inline in a component so each number has one home: if
 * one ever changes it should change in exactly one place.
 *
 * The bKash and Nagad numbers are **merchant** accounts. In both apps that means
 * the customer must use "Payment", not "Send Money" — a Send Money to a merchant
 * number either fails or lands somewhere we cannot reconcile, so every screen
 * that shows these numbers has to say which option to pick.
 */

export type ManualPaymentMethodId = "bkash" | "nagad" | "bank";

interface ManualPaymentMethodBase {
  id: ManualPaymentMethodId;
  label: string;
  /** Brand colour, used for the tab and tile accents. */
  color: string;
  /** What the customer does, in order, to pay this way. */
  steps: string[];
  /** Label for the field asking which account they paid from. */
  payerFieldLabel: string;
  payerFieldHint: string;
  payerFieldPlaceholder: string;
}

export interface ManualWalletMethod extends ManualPaymentMethodBase {
  kind: "wallet";
  /** As displayed to the customer. */
  number: string;
  /** Digits only, for the clipboard — a dash pasted into a banking app is a
   * failed payment. */
  numberPlain: string;
  /** The menu item to tap in the app. Always "Payment" for a merchant account. */
  actionLabel: string;
}

export interface ManualBankMethod extends ManualPaymentMethodBase {
  kind: "bank";
  accountName: string;
  accountNumber: string;
  bankName: string;
  branch: string;
}

export type ManualPaymentMethod = ManualWalletMethod | ManualBankMethod;

const WALLET_PAYER_FIELD = {
  payerFieldHint: "The number you paid from.",
  payerFieldPlaceholder: "01XXXXXXXXX",
};

export const MANUAL_PAYMENT_METHODS: ManualPaymentMethod[] = [
  {
    id: "bkash",
    kind: "wallet",
    label: "bKash",
    number: "01XXX-XXXXXX",
    numberPlain: "01XXXXXXXXX",
    color: "#E2136E",
    actionLabel: "Payment",
    steps: [
      'Open the bKash app and tap "Payment" — not "Send Money".',
      "Enter our merchant number and the amount you want to pay.",
      "Put your Order ID in the reference field, then confirm with your PIN.",
      "Submit the Transaction ID (TrxID) below so we can match your payment.",
    ],
    payerFieldLabel: "Your bKash number",
    ...WALLET_PAYER_FIELD,
  },
  {
    id: "nagad",
    kind: "wallet",
    label: "Nagad",
    number: "01XXX-XXXXXX",
    numberPlain: "01XXXXXXXXX",
    color: "#EC1C24",
    actionLabel: "Payment",
    steps: [
      'Open the Nagad app and tap "Payment" — not "Send Money".',
      "Enter our merchant number and the amount you want to pay.",
      "Put your Order ID in the reference field, then confirm with your PIN.",
      "Submit the Transaction ID (TrxID) below so we can match your payment.",
    ],
    payerFieldLabel: "Your Nagad number",
    ...WALLET_PAYER_FIELD,
  },
  {
    id: "bank",
    kind: "bank",
    label: "Bank (NPSB)",
    accountName: "Account Holder Name",
    accountNumber: "XXXXXXXXXXXXX",
    bankName: "Bank Name",
    branch: "Branch Name",
    color: "#1F5F8B",
    steps: [
      "In your bank app or internet banking, choose NPSB / Other Bank Transfer.",
      "Enter the account details shown here exactly as they appear.",
      "Put your Order ID in the reference or remarks field.",
      "Submit the transaction or reference number below so we can match your payment.",
    ],
    payerFieldLabel: "Your account number",
    payerFieldHint: "The account you transferred from.",
    payerFieldPlaceholder: "Your bank account number",
  },
];

export const isWalletMethod = (
  method: ManualPaymentMethod,
): method is ManualWalletMethod => method.kind === "wallet";

/** Where the customer sends their transaction ID if the form will not do. */
export const MANUAL_PAYMENT_SUPPORT = {
  whatsappNumber: "8801XXXXXXXXX",
  displayNumber: "+8801XXX-XXXXXX",
};
