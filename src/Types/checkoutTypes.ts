import { SingleProductOfOrderOrCheckout } from "./public-types";

export interface CheckoutResponse {
  message: string;
  result: CheckoutType;
  status: boolean;
}

export interface CheckoutType {
  _id: string;
  userId: string;
  products: SingleProductOfOrderOrCheckout[];
  createdAt: Date;
  updatedAt: Date;
  __v: number;
}

export interface CouponDetailsResponse {
  success: boolean;
  message: string;
  result: CouponDetails;
}

export interface CouponDetails {
  _id: string;
  userDetails: string;
  discountType: "FIXED" | "PERCENTAGE";
  discountAmount: number;
  minimumOrderAmount: number;
  couponCode: string;
  companyDiscountTypeForCollaborator: string;
  companyDiscountForCollaborator: number;
  expiryDate: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

