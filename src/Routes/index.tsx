export const ROUTES = {
  HOME: "/",
  LOG_IN: (redirect?: string) =>
    `/auth/login${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}`,
  REGISTRATION: "/auth/registration",
  REGISTER: (redirect?: string) =>
    `/auth/registration${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}`,
  /** Phone + address step every account must finish (Google sign-ups). */
  COMPLETE_PROFILE: (redirect?: string) =>
    `/auth/complete-profile${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}`,
  FORGOT_PASSWORD: "/auth/forgot-password",
  ABOUT_US: "/about-us",
  CONTACT_US: "/contact-us",
  FAQ: "/faq",
  REFER_AND_EARN: "/refer-and-earn",
  REVIEWS: "/reviews",
  REVIEW_DETAILS: (slug: string | number) => `/reviews/${slug}`,
  VIDEOS: "/videos",
  RETURN_AND_REFUND: "/return-and-refund",
  SHIPPING_AND_DELIVERY: "/shipping-and-delivery",
  TERMS_AND_CONDITIONS: "/terms-and-conditions",
  PRIVACY_POLICY: "/privacy-policy",
  CART: "/cart",
  CHECKOUT: "/checkout",
  WISHLIST: "/wishlist",
  TRACK_ORDER: "/track-order",
  COMPARE: (slugs: string[] = []) =>
    slugs.length ? `/compare?products=${slugs.join(",")}` : "/compare",
  SUCCESS: (id: string) => `/success/${id}`,
  SEARCH: (searchQuery?: string) =>
    `/search?searchQuery=${searchQuery ? searchQuery : ""}`,
  PRODUCTS: {
    HOME: "/products",
    VIEW: (slug: string | number) => `/product/${slug}`,
    BUY: (slug: string | number) => `/buy/${slug}`,
    TYPE: (slug: string) => `/products?productType=${slug}`,
    MAIN_CATEGORY: (slug: string) => `/main-category/${slug}`,
    CATEGORY: (slug: string) => `/category/${slug}`,
    OCCASION: (slug: string) => `/products?occasion=${slug}`,
    FABRIC: (slug: string) => `/products?fabric=${slug}`,
  },
  CATEGORIES: "/categories",
  BRANDS: {
    HOME: "/brands",
    VIEW: (slug: string | number) => `/brand/${slug}`,
  },
  BLOGS: {
    HOME: "/blogs",
    VIEW: (slug: string | number) => `/blogs/${slug}`,
    AUTHOR: (slug?: string | number) => `/blogs/author/${slug}`,
  },
  SITEMAP: {
    HOME: "/sitemap",
  },
  DASHBOARD: {
    HOME: "/dashboard",
    PROFILE: "/dashboard/profile",
    ACCOUNT: "/dashboard/account",
    WALLET: "/dashboard/wallet",
    AFFILIATE_DASHBOARD: "/dashboard/affiliate-dashboard",
    ORDERS: {
      HOME: "/dashboard/orders",
      VIEW: (slug: string | number) => `/dashboard/orders/${slug}`,
    },
    SUPPORT: {
      HOME: "/dashboard/support",
      // VIEW: (slug: string | number) => `/dashboard/orders/${slug}`,
    },
  },
} as const;
