/**
 * The single source of truth for Bongoboti's return and refund policy.
 *
 * Every customer-facing statement about returns — the policy page, the FAQ, the
 * product trust badges, the Product JSON-LD, the Merchant Center feed — must be
 * derived from this object rather than restated by hand. Restating it by hand is
 * how the site ended up telling shoppers "Easy Returns / Hassle-free refunds"
 * while the policy page said returns are accepted for damaged, defective or
 * wrong items only.
 *
 * Values here are transcribed from the published policy at
 * https://bongoboti.com/return-and-refund and the FAQ. Nothing is inferred.
 *
 * `null` means the business has not published a rule, NOT that the rule is
 * permissive. Anything reading this file must treat `null` as "do not state
 * anything" — never as a default, and never as an excuse to guess. The
 * BUSINESS_DECISIONS list below names each one.
 */

export type Undetermined = null;

export interface ReturnPolicy {
  /** ISO country the policy applies to. */
  country: "BD";
  currency: "BDT";
  policyUrl: string;

  /** Returns for items that arrived damaged, defective or incorrect. */
  defectiveReturns: {
    accepted: true;
    /** Days from delivery in which the customer must report the problem. The
     * policy counts *working* days ("কার্যদিবস"), not calendar days. */
    reportWindowDays: 7;
    reportWindowUnit: "working-days";
    /** Photo or video evidence of the problem is required. */
    evidenceRequired: true;
    /** Condition the item must be returned in. */
    condition: "unworn-unwashed-original-packaging";
  };

  /**
   * Change-of-mind / buyer's-remorse returns.
   *
   * The published policy grants returns only for damaged, defective or wrong
   * items, and never addresses non-defective returns either way. Google's
   * Merchant Center guidance expects a policy to cover general returns, so this
   * is the single most consequential gap — see BUSINESS_DECISIONS[0].
   */
  generalReturns: {
    /** `null` = the business has not decided or published a rule. */
    accepted: Undetermined;
    windowDays: Undetermined;
  };

  /** Who bears the cost of shipping an item back. The policy is silent. */
  returnShipping: {
    /** `null` = unpublished. It is NOT free by default. */
    paidBy: Undetermined;
    feeAmount: Undetermined;
    /** Whether the original outbound delivery charge is refunded. */
    originalShippingRefunded: Undetermined;
  };

  /** How an approved item travels back. The policy says the customer sends it
   * after approval; no courier, address or prepaid label is published. */
  returnMethod: {
    kind: "ship-back-after-approval";
    /** No return address is published on the site. */
    publishedReturnAddress: Undetermined;
    prepaidLabelProvided: false;
  };

  refund: {
    /** Refund goes back to the original payment method. */
    outcome: "original-payment-method";
    /** Working days after the returned item is received and inspected. */
    processingDaysMin: 7;
    processingDaysMax: 10;
    processingUnit: "working-days";
    /** Settlement by the bank or provider is outside Bongoboti's control. */
    settlementControlledByProvider: true;
  };

  /** Whether an item can be swapped rather than refunded. Never mentioned. */
  exchanges: {
    offered: Undetermined;
  };

  restockingFee: {
    charged: Undetermined;
    percentage: Undetermined;
  };

  /** Categories excluded from refunds, as published. */
  exclusions: {
    /** Items bought on sale, discount or final-sale campaigns. */
    saleItemsRefundable: false;
    /** Worn, washed, altered, or missing original packaging. */
    openedOrUsedRefundable: false;
  };

  contact: {
    email: string;
    whatsapp: string;
    contactPageUrl: string;
  };
}

export const RETURN_POLICY: ReturnPolicy = {
  country: "BD",
  currency: "BDT",
  policyUrl: "https://bongoboti.com/return-and-refund",

  defectiveReturns: {
    accepted: true,
    reportWindowDays: 7,
    reportWindowUnit: "working-days",
    evidenceRequired: true,
    condition: "unworn-unwashed-original-packaging",
  },

  generalReturns: {
    accepted: null,
    windowDays: null,
  },

  returnShipping: {
    paidBy: null,
    feeAmount: null,
    originalShippingRefunded: null,
  },

  returnMethod: {
    kind: "ship-back-after-approval",
    publishedReturnAddress: null,
    prepaidLabelProvided: false,
  },

  refund: {
    outcome: "original-payment-method",
    processingDaysMin: 7,
    processingDaysMax: 10,
    processingUnit: "working-days",
    settlementControlledByProvider: true,
  },

  exchanges: {
    offered: null,
  },

  restockingFee: {
    charged: null,
    percentage: null,
  },

  exclusions: {
    saleItemsRefundable: false,
    openedOrUsedRefundable: false,
  },

  contact: {
    email: "info@bongoboti.com",
    whatsapp: "+8801XXX-XXXXXX",
    contactPageUrl: "https://bongoboti.com/contact-us",
  },
};

/**
 * Decisions the business must make before the corresponding data can be
 * published. Each one is currently `null` above; none may be filled in by
 * guessing, because each is a commitment to customers and to Google.
 */
export const BUSINESS_DECISIONS = [
  {
    id: "general-returns",
    question:
      "Does Bongoboti accept unworn, unwashed, non-defective sarees back (change of mind), and if so within how many days?",
    whyGoogleNeedsIt:
      "Merchant Center expects a return policy to cover general returns, not only defective items. Until this is answered the account-level policy cannot be described accurately.",
    reflectedIn: [
      "RETURN_POLICY.generalReturns",
      "the return policy page",
      "Product JSON-LD hasMerchantReturnPolicy",
      "Merchant Center account-level return policy",
    ],
  },
  {
    id: "return-shipping-cost",
    question:
      "Who pays to ship an item back — Bongoboti or the customer — and does the answer differ for a defective item versus a change-of-mind return?",
    whyGoogleNeedsIt:
      "`returnFees` / return shipping fee is a required part of a Merchant Center return policy. The Product JSON-LD previously claimed free returns, which nothing on the site supports.",
    reflectedIn: [
      "RETURN_POLICY.returnShipping",
      "the return policy page",
      "Product JSON-LD returnFees",
    ],
  },
  {
    id: "exchanges",
    question:
      "Are exchanges offered as an alternative to a refund, and under what conditions?",
    whyGoogleNeedsIt:
      "Merchant Center asks whether the policy allows exchanges. The site has never stated one way or the other.",
    reflectedIn: ["RETURN_POLICY.exchanges", "the return policy page"],
  },
  {
    id: "restocking-fee",
    question: "Is any restocking fee deducted from an approved refund?",
    whyGoogleNeedsIt:
      "A restocking fee must be disclosed in the policy and in Merchant Center if one is charged.",
    reflectedIn: ["RETURN_POLICY.restockingFee", "the return policy page"],
  },
  {
    id: "return-address",
    question:
      "What is the return address, and which courier should a customer use to send an approved return back?",
    whyGoogleNeedsIt:
      "The policy must tell the customer exactly what to do. Today it says support will explain the steps, which cannot be verified by a reviewer reading the page.",
    reflectedIn: ["RETURN_POLICY.returnMethod", "the return policy page"],
  },
] as const;

/**
 * Whether the return policy can be described to Google truthfully today.
 *
 * `hasMerchantReturnPolicy` in schema.org models a *general* return window. With
 * `generalReturns.accepted` unresolved, any value chosen for it would be a
 * guess: a finite window would advertise change-of-mind returns the business
 * does not offer, and "not permitted" would deny the defective-item returns it
 * does. Emitting nothing is the only honest option, so callers must check this
 * before building the block.
 */
export const canPublishMerchantReturnPolicy = (
  policy: ReturnPolicy = RETURN_POLICY,
): boolean =>
  policy.generalReturns.accepted !== null &&
  policy.returnShipping.paidBy !== null;
