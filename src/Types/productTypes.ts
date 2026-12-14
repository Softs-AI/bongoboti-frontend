export interface ProductListType {
  status: boolean;
  message: string;
  results: SingleProductOfList[];
  areYouLookingFor: SingleProductOfList[];
  count: number;
  totalNoOfPages: number;
  currentPage: string;
}

export interface RelatedProductListType {
  status: boolean;
  message: string;
  result: {
    relatedProducts: SingleProductOfList[];
    sameBrandProducts: SingleProductOfList[];
  };
}

export interface SingleProductOfList {
  _id: string;
  id: string;
  slug: string;
  name: string;
  price: number;
  discountPrice: number;
  deal: string;
  mainImageUrl: string;
  rating: number;
  brand: string;
  size: string;
  isAvailable: boolean;
  /** Ordered ahead of stock; ships when it arrives. */
  isPreOrder?: boolean;
  productCategory: string;
  totalSold: number;
  variants: string[];
}

export interface SingleProductResponse {
  status: boolean;
  message: string;
  result: SingleProductDetailsType;
  areYouLookingFor: SingleProductOfList[];
}
export interface SingleProductDetailsType {
  _id: string;
  id: string;
  sku: string;
  slug: string;
  name: string;
  size: string;
  availableQuantity: number;
  price: number;
  discountPrice: number;
  mainImageUrl: string;
  video: string;
  images: string[];
  deal: string;
  brand: string;
  brandSlug: string;
  categorySlug: string;
  productCategory: string;
  ingredients: string;
  occasion: string[];
  fabric: string;
  // productType: string;
  origin: string;
  isFeatured: boolean;
  isTopSelling: boolean;
  isCombo: boolean;
  isOnSale: boolean;
  details: string;
  productDescription: string;
  howToUse: string;
  banglaDescription: string;
  isAvailable: boolean;
  /** Ordered ahead of stock; ships when it arrives. */
  isPreOrder?: boolean;
  rating: number;
  reviewCount: number;
  metaDescription: string;
  metaTitle: string;
  keywords: string;
  relatedProducts: SingleProductOfList[];
  linkedProduct: SingleProductOfList;
  variants: SingleProductOfList[];
  reviews?: {
    id: string;
    reviewerId: string;
    reviewerName: string;
    reviewerEmail: string;
    reviewMessage: string;
    reviewImage: string;
    rating: number;
  }[];
  faqs?: {
    _id: string;
    question: string;
    answer: string;
  }[];
}
