import { SingleReview } from "@/app/reviews/page";
import { NavbarOffer } from "@/Components/LandingPage/LandingPageOverview/homePageContentTypes";
import { SERVER_BASE_URL } from "@/environment/environment";
import {
  SingleBrand,
  SingleCategory,
} from "@/services/bannerBrandCategoryServices";
import { CartListType, SingleCartItem } from "@/Types/cartPageTypes";
import { RelatedProductListType } from "@/Types/productTypes";
import { UserHeaderResponse } from "@/Types/userTypes";
import { SingleWishlistItem, WishlistResult } from "@/Types/wishlistTypes";
import { cookies } from "next/headers";
import type { GetActiveOffersResponse } from "@/services/activeOfferServices";
import { SingleBanner } from "@/services/bannerServices";
import { SingleBlogDetails } from "@/services/blogServices";
import { cache } from "react";
import { withTimeout } from "./serverFetch";

/**
 * Server-side twins of the `useQuery` calls the layout and the homepage used to
 * fire from the browser. Everything here is public, cacheable data, so it is
 * fetched once on the server, shared between requests by the Next data cache,
 * and handed to the client as `initialData` — the browser makes no request for
 * it on first paint.
 *
 * User-scoped lookups (cart, wishlist, header details) deliberately stay on the
 * client: they depend on the visitor's cookie and must never be cached.
 *
 * Each helper resolves to an empty list rather than throwing — a slow or broken
 * side-panel API should degrade that one strip, not take down the page.
 */

/** Wraps a cacheable GET so a failure never bubbles into the render. */
async function fetchJson<T>(
  path: string,
  revalidate: number,
): Promise<T | null> {
  try {
    const res = await fetch(
      `${SERVER_BASE_URL}${path}`,
      withTimeout({ next: { revalidate } }),
    );

    if (!res.ok) {
      return null;
    }

    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const getBannersServer = cache(async (): Promise<SingleBanner[]> => {
  const data = await fetchJson<{ results?: SingleBanner[] }>(
    "/banners/get-all",
    300,
  );
  return data?.results ?? [];
});

export const getCategoriesServer = cache(
  async (): Promise<SingleCategory[]> => {
    const data = await fetchJson<{ results?: SingleCategory[] }>(
      "/categories/get-all",
      3600,
    );
    return data?.results ?? [];
  },
);

export const getBrandsServer = cache(async (): Promise<SingleBrand[]> => {
  const data = await fetchJson<{ results?: SingleBrand[] }>(
    "/brands/get-all",
    3600,
  );
  return data?.results ?? [];
});

export const getOccasionsServer = cache(async (): Promise<SingleCategory[]> => {
  const data = await fetchJson<{ results?: SingleCategory[] }>(
    "/occasions/get-all",
    3600,
  );
  return data?.results ?? [];
});

export const getFabricsServer = cache(
  async (): Promise<SingleCategory[]> => {
    const data = await fetchJson<{ results?: SingleCategory[] }>(
      "/fabrics/get-all",
      3600,
    );
    return data?.results ?? [];
  },
);

export const getNavbarOffersServer = cache(async (): Promise<NavbarOffer[]> => {
  const data = await fetchJson<{ results?: NavbarOffer[] }>(
    "/offers/navbar",
    300,
  );
  return data?.results ?? [];
});

/**
 * Offers running now, so the first HTML already carries offer prices. Kept for
 * a minute only; the browser re-checks on load (see useActiveOffers).
 */
export const getActiveOffersServer = cache(() =>
  fetchJson<GetActiveOffersResponse>("/settings/active-offers", 60),
);

export const getHomePageReviewsServer = cache(
  async (): Promise<SingleReview[]> => {
    const data = await fetchJson<{ reviews?: SingleReview[] }>(
      "/review/get-all",
      300,
    );
    return data?.reviews ?? [];
  },
);

export const getBlogsServer = cache(async (): Promise<SingleBlogDetails[]> => {
  const data = await fetchJson<{ results?: SingleBlogDetails[] }>(
    "/blogs/get-all",
    600,
  );
  return data?.results ?? [];
});

/**
 * The "Related Products" and "From Same Brand" rails on a product page. The
 * browser used to request these 800ms after mount, so the rails popped in well
 * after the fold had settled.
 */
export const getRelatedProductsServer = cache(
  async (
    productId: string,
    category: string,
    brand: string,
  ): Promise<RelatedProductListType["result"]> => {
    const empty = { relatedProducts: [], sameBrandProducts: [] };

    if (!productId) return empty;

    const query = new URLSearchParams({
      productId,
      productCategory: category ?? "",
      brand: brand ?? "",
    });

    const data = await fetchJson<RelatedProductListType>(
      `/products/get-related-products?${query.toString()}`,
      300,
    );

    return {
      relatedProducts: data?.result?.relatedProducts ?? [],
      sameBrandProducts: data?.result?.sameBrandProducts ?? [],
    };
  },
);

/**
 * Approved reviews for one product, for server rendering.
 *
 * The product page published `aggregateRating` while the review list rendered
 * client-side, so the rating had no visible counterpart in the HTML — the shape
 * of thing Google drops a rich result over. Fetching them here lets the page
 * show the summary and emit genuine `Review` objects built from real rows.
 *
 * `reviewerEmail` is deliberately never returned: it is on the API payload and
 * must not reach the page.
 */
export const getProductReviewsServer = cache(
  async (productId: string): Promise<ProductReview[]> => {
    if (!productId) return [];

    const data = await fetchJson<{ reviews?: RawProductReview[] }>(
      `/review/get-all?productId=${encodeURIComponent(productId)}`,
      300,
    );

    return (data?.reviews ?? [])
      .filter((review) => review?.isApproved && review?.reviewMessage)
      .map((review) => ({
        id: review._id,
        reviewerName: review.reviewerName || "Verified Customer",
        rating: Number(review.rating) || 0,
        reviewMessage: review.reviewMessage ?? "",
        createdAt: review.createdAt,
      }));
  },
);

interface RawProductReview {
  _id: string;
  reviewerName?: string;
  rating?: number;
  reviewMessage?: string;
  isApproved?: boolean;
  createdAt?: string;
}

/** The public shape — no reviewer email, no internal flags. */
export interface ProductReview {
  id: string;
  reviewerName: string;
  rating: number;
  reviewMessage: string;
  createdAt?: string;
}

/** The layout-level lookups every page's navbar and footer read. */
export const getLayoutData = cache(async () => {
  const [banners, categories, brands, navbarOffers, occasions, fabrics] =
    await Promise.all([
      getBannersServer(),
      getCategoriesServer(),
      getBrandsServer(),
      getNavbarOffersServer(),
      getOccasionsServer(),
      getFabricsServer(),
    ]);

  return { banners, categories, brands, navbarOffers, occasions, fabrics };
});

export interface LayoutData {
  banners: SingleBanner[];
  categories: SingleCategory[];
  brands: SingleBrand[];
  navbarOffers: NavbarOffer[];
  occasions: SingleCategory[];
  fabrics: SingleCategory[];
}

/* ── Signed-in visitor ────────────────────────────────────────────────────── */

/**
 * One authenticated GET. Never cached and never shared: it carries the
 * visitor's own bearer token, so `no-store` is not an optimisation choice, it
 * is what keeps one customer's cart out of another's response.
 */
async function fetchAuthedJson<T>(
  path: string,
  accessToken: string,
): Promise<T | null> {
  try {
    const res = await fetch(
      `${SERVER_BASE_URL}${path}`,
      // Three of these run in the root layout for every signed-in visitor, and
      // `no-store` means none of them is ever served from cache. Without a
      // deadline a stalled socket pins the whole render — request, RSC payload
      // and all — for as long as the backend keeps it open, so concurrent
      // renders accumulate instead of draining.
      withTimeout({
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      }),
    );

    if (!res.ok) {
      return null;
    }

    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export interface UserScopedData {
  userHeader?: UserHeaderResponse;
  wishlist: SingleWishlistItem[];
  cartItems: SingleCartItem[];
}

/**
 * The header summary, wishlist and cart of the signed-in visitor.
 *
 * Returns `undefined` for a guest, and also when the token is rejected or the
 * API is unreachable — the client-side queries stay armed for that case, so an
 * expired token still reaches the axios interceptor that signs the user out.
 */
export const getUserScopedData = cache(
  async (): Promise<UserScopedData | undefined> => {
    const accessToken = (await cookies()).get("GMK")?.value;
    if (!accessToken) return undefined;

    const [header, wishlist, cart] = await Promise.all([
      fetchAuthedJson<UserHeaderResponse>("/users/get-header", accessToken),
      fetchAuthedJson<WishlistResult>("/wishlist/get-all", accessToken),
      fetchAuthedJson<CartListType>("/cart/get-all", accessToken),
    ]);

    // A rejected token fails all three; let the browser retry and handle the
    // 401 rather than rendering the visitor as signed out.
    if (!header && !wishlist && !cart) return undefined;

    return {
      userHeader: header ?? undefined,
      wishlist: wishlist?.results ?? [],
      cartItems: cart?.results ?? [],
    };
  },
);
