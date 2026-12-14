export interface WalletRules {
  minRedeemPoints: number;
  pointValueTaka: number;
  referralDiscountPercent: number;
  referrerRewardPercent: number;
  selfPurchaseRewardPercent: number;
}

export interface WalletSummary {
  referralCode: string;
  walletPoints: number;
  canRedeem: boolean;
  hasUsedReferralCode: boolean;
  referralCodeUsed: string;
  /** First name of the referrer this customer is linked to, if any. */
  referredByName?: string;
  referredOrderCount: number;
  /** False until the customer has a delivered order — their code won't work yet. */
  canRefer?: boolean;
  /** Points earned on orders not yet delivered (added on delivery). */
  pendingReferralPoints?: number;
  pendingPurchasePoints?: number;
  totalReferralEarned: number;
  totalPurchaseEarned: number;
  totalRedeemed: number;
  rules: WalletRules;
}

export interface WalletSummaryResponse {
  success: boolean;
  message: string;
  result: WalletSummary;
}

export type WalletTransactionType =
  | "REFERRAL_EARN"
  | "PURCHASE_EARN"
  | "REDEEM"
  | "REDEEM_REFUND"
  | "REFERRAL_REVERSAL"
  | "PURCHASE_REVERSAL"
  | "ADMIN_ADJUSTMENT";

export interface WalletTransaction {
  _id: string;
  type: WalletTransactionType;
  points: number;
  balanceAfter: number;
  orderId: string;
  note: string;
  createdAt: string;
}

export interface WalletHistoryResponse {
  success: boolean;
  message: string;
  result: {
    items: WalletTransaction[];
    total: number;
    page: number;
    limit: number;
  };
}

export interface ReferralValidationResponse {
  success: boolean;
  message: string;
  result?: {
    referralCode: string;
    referrerName: string;
    discountPercent: number;
  };
}
