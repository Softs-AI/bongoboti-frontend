export interface BrandType {
  id: string | number;
  name: string;
  image: string;
}

export type BrandListType = BrandType[];

export interface SingleProductOfOrderOrCheckout {
  productId: string;
  name: string;
  brand: string;
  variantLabel?: string;
  image: string;
  price: number;
  discountPrice: number;
  quantity: number;
  _id: string;
  productCategory: string;
  mainImageUrl: string;
}

interface DeliveryCharge {
  label: string;
  amount: number;
  _id: string;
}

export interface ShopSettings {
  _id: string;
  logoUrl: string;
  logoAltText: string;
  footerLogoUrl: string;
  footerLogoAltText: string;
  footerSloganText: string;
  upperNavbarScrollText: string[];

  isFreeDeliveryOn: boolean;
  /** "none" | "winter" | "monsoon" | "summer" */
  seasonalTheme?: "none" | "winter" | "monsoon" | "summer";
  deliveryCharges: DeliveryCharge[];
  /** Wallet points needed before redeeming; set in admin → Shop Settings. */
  minRedeemPoints?: number;

  facebook?: string;
  instagram?: string;
  twitter?: string;
  youtube?: string;
  linkedin?: string;
  tiktok?: string;
  address: string;
  phoneNumber: string;
  email: string;
  whatsAppNumber: string;
  messenger: string;

  gtmIds?: string[];
  googleTagManagerIds?: string[];
  facebookDomainVerification?: string;
  googleSiteVerification?: string;

  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string[];
  openGraphImages?: string[];
  openGraphUrl?: string;
  openGraphSiteName?: string;
}
export interface GetShopSettingsResponse {
  success: string;
  result: ShopSettings;
  message: string;
}
