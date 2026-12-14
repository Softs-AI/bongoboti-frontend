export interface SingleLocalCartItem {
  id: string;
  name: string;
  size: string;
  price: number;
  discountPrice: number;
  deal: string;
  mainImageUrl: string;
  rating: number;
  brand: string;
  isAvailable: boolean;
  /** Ordered ahead of stock; ships when it arrives. */
  isPreOrder?: boolean;
  quantity: number;
  slug?: string;
  productCategory?: string;
}
