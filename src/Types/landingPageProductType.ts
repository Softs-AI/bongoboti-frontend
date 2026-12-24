import { SingleProductDetailsType } from "./productTypes";

export interface LandingPageProductDetailsResponse {
  success: boolean;
  message: string;
  result: LandingPageProductDetails;
}

/** A variant or add-on as the landing page endpoint returns it. */
export interface LandingOrderableProduct {
  _id: string;
  id: string;
  slug: string;
  name: string;
  variantLabel?: string;
  brand: string;
  productCategory: string;
  price: number;
  discountPrice: number;
  mainImageUrl: string;
  rating?: number;
  reviewCount?: number;
  isAvailable: boolean;
  isPreOrder?: boolean;
  availableQuantity?: number;
}

export interface LandingStat {
  icon: string;
  value: string;
  label: string;
}

export interface LandingTextItem {
  icon?: string;
  title: string;
  description: string;
}

export interface LandingTestimonial {
  name: string;
  location: string;
  text: string;
  rating: number;
}

/** Design 8 copy. Empty fields fall back to product data or hide a section. */
export interface LandingPageContent {
  accentColor?: string;
  announcements?: string[];
  heroBadge?: string;
  heroDescription?: string;
  ratingText?: string;
  ctaLabel?: string;
  stats?: LandingStat[];
  problemsTitle?: string;
  problemsSubtitle?: string;
  problems?: LandingTextItem[];
  benefitsTitle?: string;
  benefitsSubtitle?: string;
  benefits?: LandingTextItem[];
  ingredientsTitle?: string;
  ingredientsSubtitle?: string;
  ingredients?: LandingTextItem[];
  beforeAfterTitle?: string;
  beforeAfterSubtitle?: string;
  beforeImage?: string;
  afterImage?: string;
  beforeLabel?: string;
  afterLabel?: string;
  testimonialsTitle?: string;
  testimonialsSubtitle?: string;
  testimonials?: LandingTestimonial[];
  showcaseImage?: string;
  showcaseSubtitle?: string;
  guaranteeTitle?: string;
  guaranteeText?: string;
  faqTitle?: string;
  orderTitle?: string;
  orderSubtitle?: string;
  showVariants?: boolean;
  addOnTitle?: string;
}

export interface LandingPageProductDetails {
  _id: string;
  /** `variants` arrive populated as `LandingOrderableProduct`s. */
  productDetails: SingleProductDetailsType;
  relatedProducts: LandingOrderableProduct[];
  content?: LandingPageContent;
  id: string;
  slug: string;
  title: string;
  punchLine: string;
  youtubeUrl: string;
  priceLine: string;
  whyBest: WhyBest;
  whyBestTwo: WhyBest;
  whyBuy: WhyBuy;
  usage: Usage;
  video: string;
  imageUrl: string;
  sections: WhyBest[];
  selectedTheme: number;
  generalQuestions: GeneralQuestion[];
  reviewImages: string[];
  createdAt: Date;
  updatedAt: Date;
  __v: number;
}

export interface WhyBest {
  image: string;
  title: string;
  options: string[];
  _id: string;
}

export interface WhyBuy {
  image: string;
  title: string;
  options: string[];
  _id: string;
}

export interface Usage {
  image: string;
  title: string;
  options: string[];
  _id: string;
}

export interface GeneralQuestion {
  question: string;
  answer: string;
  _id: string;
}
