import { SingleCategory } from "@/services/bannerBrandCategoryServices";
import { SingleBanner } from "@/services/bannerServices";
import { SingleProductOfList } from "@/Types/productTypes";

export interface HomePageContentResponse {
  status: boolean;
  message: string;
  results: HomePageItems;
}

export interface HomePageItems {
  banners: SingleBanner[];
  homeProducts: SingleProductOfList[];
  comboProducts: SingleProductOfList[];
  // bestSellerProducts: SingleProductOfList[];
  specialOfferData: SpecialOfferData[];
  categories: SingleCategory[];
  homePageSections: SingleHomeContent[];
  productTypes: SingleCategory[];
}

export interface SpecialOfferData {
  _id: string;
  __v: number;
  createdAt: string;
  endTime: string;
  /**
   * Capped at 10 by the homepage endpoint; the offer's own `/offers/[slug]`
   * page receives the full list.
   */
  products: SingleProductOfList[];
  specialDiscount: number;
  startTime: string;
  title: string;
  slug: string;
  updatedAt: string;
  bannerUrl: string;
  description: string;
  /* SEO for the offer's own page; each falls back to the field above it. */
  metaTitle?: string;
  metaDescription?: string;
  /** Comma-separated. */
  keywords?: string;
  /* Admin-controlled presentation — see `offerStyles.ts`. */
  showInHomepage?: boolean;
  titleColor?: string;
  titleAnimation?: string;
  contentAlignment?: string;
  showSeeAllButton?: boolean;
  seeAllPosition?: string;
  showInNavbar?: boolean;
  navbarLabel?: string;
  navbarBgColor?: string;
  navbarTextColor?: string;
  navbarBorderColor?: string;
  navbarAnimation?: string;
}

/** The trimmed shape `/offers/navbar` returns: no products, just the chip. */
export interface NavbarOffer {
  _id: string;
  title: string;
  slug: string;
  order: number;
  navbarLabel?: string;
  navbarBgColor?: string;
  navbarTextColor?: string;
  navbarBorderColor?: string;
  navbarAnimation?: string;
}

export interface SingleHomeContent {
  _id: string;
  selectedType: string;
  selectedOption: string;
  imageUrl: string;
  imageAlt: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  createdAt: string;
  updatedAt: string;
  name: string;
  __v: number;
  products: SingleProductOfList[];
}

/* ── What actually crosses the server/client boundary ─────────────────────────
 *
 * `app/page.tsx` renders on the server and hands its result to
 * `LandingPageOverview`, a client component. Every prop it passes is serialised
 * twice into the response: once as HTML, once as the RSC payload the browser
 * replays to hydrate. So a field the homepage never renders is not free — it is
 * paid for twice, in a document the visitor waits on.
 *
 * The types below name only the fields the homepage actually reads, so the
 * trimming in `page.tsx` is checked by the compiler rather than left to
 * comments: widening one of these is what forces the matching field back into
 * the payload.
 */

/** A product strip on the homepage. Its SEO fields belong to its own page. */
export type HomepageViewSection = Pick<
  SingleHomeContent,
  "_id" | "selectedType" | "selectedOption" | "imageUrl" | "name" | "products"
>;

/**
 * `HomePageItems` minus what the homepage does not render: `categories` (60 of
 * them, ~11 KB — the "Featured Categories" strip that reads it is commented
 * out), and `homeProducts`/`comboProducts`, which the endpoint stopped
 * returning.
 */
export type HomepageViewContent = Omit<
  HomePageItems,
  "categories" | "homeProducts" | "comboProducts" | "homePageSections"
> & {
  homePageSections: HomepageViewSection[];
};

/** One card in "What Our Customers Say". */
export interface HomepageReviewCard {
  _id: string;
  /**
   * `<product-slug>-review-<n>`. Absent on reviews written before slugs existed
   * and not yet backfilled — those still resolve by `_id`.
   */
  slug?: string;
  reviewerName: string;
  reviewMessage: string;
  reviewImage: string;
  rating: number;
  createdAt: string;
  productId: {
    mainImageUrl: string;
    name: string;
    slug: string;
  };
}

/** One card in "Bongoboti Articles". */
export interface HomepageBlogCard {
  id: string;
  slug: string;
  title: string;
  image: string;
  brief: string;
  createdAt: string;
}
