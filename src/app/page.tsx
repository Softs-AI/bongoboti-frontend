import LandingPageOverview from "@/Components/LandingPage/LandingPageOverview/LandingPageOverview";
import {
  HomePageContentResponse,
  HomepageBlogCard,
  HomepageReviewCard,
  HomepageViewContent,
} from "@/Components/LandingPage/LandingPageOverview/homePageContentTypes";
import { SERVER_BASE_URL } from "@/environment/environment";
import HomepageLayout from "@/Layouts/HomepageLayout";
import PageVoiceOver from "@/Components/ReusableComponents/PageVoiceOver/PageVoiceOver";
import {
  getBlogsServer,
  getHomePageReviewsServer,
} from "@/services/serverQueries";
import { SingleBlogDetails } from "@/services/blogServices";
import { SingleReview } from "@/app/reviews/page";
import { withTimeout } from "@/services/serverFetch";
import { SingleBanner } from "@/services/bannerServices";
import { getBannerTone } from "@/services/bannerTone";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getWebPageSchema } from "@/utils/seoSchema";
import { NewCollectionItem } from "@/Components/LandingPage/NewCollection/NewCollectionShowcase";
import { BestSellerItem } from "@/Components/LandingPage/BestSellers/BestSellersCarousel";

export const metadata: Metadata = {
  title: "Bongoboti | Buy Dhakai Jamdani, Tangail & Benarasi Sarees Online in Bangladesh",
  description:
    "Shop authentic Dhakai Jamdani, Tangail and Benarasi sarees online in Bangladesh at Bongoboti. Handloom silk, cotton and katan sarees for weddings, Eid, Puja and everyday wear, delivered across Bangladesh.",
  alternates: {
    canonical: "https://bongoboti.com/",
  },
  openGraph: {
    title: "Bongoboti | Buy Dhakai Jamdani, Tangail & Benarasi Sarees Online in Bangladesh",
    description:
      "Shop authentic Dhakai Jamdani, Tangail and Benarasi sarees online in Bangladesh at Bongoboti. Handloom silk, cotton and katan sarees for weddings, Eid, Puja and everyday wear, delivered across Bangladesh.",
    url: "https://bongoboti.com/",
    siteName: "Bongoboti",
    images: ["https://bongoboti.com/images/og-image.jpg"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bongoboti | Buy Dhakai Jamdani, Tangail & Benarasi Sarees Online in Bangladesh",
    description:
      "Shop authentic Dhakai Jamdani, Tangail and Benarasi sarees online in Bangladesh at Bongoboti. Handloom silk, cotton and katan sarees for weddings, Eid, Puja and everyday wear, delivered across Bangladesh.",
    images: ["https://bongoboti.com/images/og-image.jpg"],
  },
};

/**
 * The WebPage entity for this URL.
 *
 * This used to live in the root layout, which meant all 47 routes emitted it
 * with the homepage URL hard-coded — `/category/dhakai-jamdani` published two
 * conflicting WebPage entities, one of them claiming to be the homepage. Routes
 * that need their own already build one, so it belongs here.
 */
const homeWebPageSchema = getWebPageSchema(
  "Bongoboti | Buy Dhakai Jamdani, Tangail & Benarasi Sarees Online in Bangladesh",
  "Shop authentic Dhakai Jamdani, Tangail and Benarasi sarees online in Bangladesh at Bongoboti. Handloom silk, cotton and katan sarees for weddings, Eid, Puja and everyday wear, delivered across Bangladesh.",
  "https://bongoboti.com/",
);

export default function Home() {
  return (
    <HomepageLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeWebPageSchema) }}
      />
      {/* Greets the visitor once per browser session. */}
      <PageVoiceOver
        src="/audio/bongoboti-welcome.mp3"
        onceKey="homepage-welcome"
        label="welcome message"
      />
      <Suspense fallback={<HomepageSpeedFallback />}>
        <HomepageContent />
      </Suspense>
    </HomepageLayout>
  );
}

/** How many cards the review and article strips render. */
const HOMEPAGE_REVIEW_COUNT = 8;
const HOMEPAGE_BLOG_COUNT = 8;

async function HomepageContent() {
  // Everything the first paint needs, in one tier of parallel requests.
  //
  // There used to be a second tier after this one: `get-all-home` returned each
  // section's products as bare ids, so the eight strips were filled in by eight
  // more requests that could not even start until this batch had landed. The
  // endpoint populates them now, so what was a two-tier waterfall is a single
  // round trip.
  const [cookieStore, data, reviews, blogs, newCollection, bestSellers] =
    await Promise.all([
    cookies(),
    getHomePageContent(),
    getHomePageReviewsServer(),
    getBlogsServer(),
    getNewCollection(),
    getBestSellers(),
  ]);
  const accessToken = cookieStore.get("GMK")?.value;
  const content = toViewContent(data.results);
  if (content) content.banners = await withBannerTones(content.banners);

  return (
    <LandingPageOverview
      accessToken={accessToken ? accessToken : ""}
      homepageContent={content}
      reviews={toReviewCards(reviews)}
      blogs={toBlogCards(blogs)}
      newCollection={newCollection}
      bestSellers={bestSellers}
    />
  );
}

/* ── Trimming the server → client payload ─────────────────────────────────────
 *
 * These props are serialised into the document twice — as HTML and as the RSC
 * payload the browser replays on hydration — so anything the homepage does not
 * render is paid for twice in the response the visitor is waiting on. The three
 * functions below cut the payload to what the components actually read; the
 * `Homepage*` types they return are what keeps that honest.
 *
 * Trimming the reviews also stops 15 customers' email addresses being published
 * in the page source: `/review/get-all` returns `reviewerEmail`, nothing renders
 * it, and it was going out to every visitor in plain text.
 */

/**
 * Tags each hero banner with how light the strip under the header is, so the
 * transparent header can switch to dark type over light artwork. Measured once
 * per image and remembered (see services/bannerTone.ts).
 */
async function withBannerTones(banners: SingleBanner[]) {
  return Promise.all(
    banners.map(async (banner) =>
      banner.bannerType === "main"
        ? { ...banner, tone: await getBannerTone(generateProductImage(banner.imageUrl)) }
        : banner,
    ),
  );
}

function toViewContent(results?: HomePageContentResponse["results"]) {
  if (!results) return undefined;

  const view: HomepageViewContent = {
    banners: results.banners ?? [],
    specialOfferData: results.specialOfferData ?? [],
    productTypes: results.productTypes ?? [],
    homePageSections: (results.homePageSections ?? []).map((section) => ({
      _id: section._id,
      selectedType: section.selectedType,
      selectedOption: section.selectedOption,
      imageUrl: section.imageUrl,
      name: section.name,
      products: section.products ?? [],
    })),
  };

  return view;
}

function toReviewCards(reviews: SingleReview[]): HomepageReviewCard[] {
  return reviews.slice(0, HOMEPAGE_REVIEW_COUNT).map((review) => ({
    _id: review._id,
    slug: review.slug,
    reviewerName: review.reviewerName,
    reviewMessage: review.reviewMessage,
    reviewImage: review.reviewImage,
    rating: review.rating,
    createdAt: review.createdAt,
    productId: {
      mainImageUrl: review.productId?.mainImageUrl,
      name: review.productId?.name,
      slug: review.productId?.slug,
    },
  }));
}

function toBlogCards(blogs: SingleBlogDetails[]): HomepageBlogCard[] {
  return blogs.slice(0, HOMEPAGE_BLOG_COUNT).map((blog) => ({
    id: blog.id,
    slug: blog.slug,
    title: blog.title,
    image: blog.image,
    brief: blog.brief,
    createdAt: blog.createdAt,
  }));
}

function HomepageSpeedFallback() {
  return (
    <div className="px-2 sm:px-6 md:px-6 lg:px-20 xl:px-28 2xl:px-32">
      <div className="mt-2 h-[25vh] animate-pulse rounded-2xl bg-gray-100 md:mt-4 md:h-[30vh] lg:h-[70vh]" />
      <div className="mt-4 h-16 animate-pulse rounded-xl bg-gray-100 md:mt-8" />
      <div className="mt-4 h-40 animate-pulse rounded-xl bg-gray-100 md:mt-6" />
    </div>
  );
}

/* Newest "New Arrival" products for the showcase under the hero. A failure here
 * must never take the homepage down, so it degrades to an empty list (the
 * section then simply does not render). Trimmed to the fields the card reads. */
async function getNewCollection(): Promise<NewCollectionItem[]> {
  try {
    const res = await fetch(
      `${SERVER_BASE_URL}/products/get-all?isNewArrival=true&size=8&page=1`,
      withTimeout({ next: { revalidate: 300 } }),
    );
    if (!res.ok) return [];
    const json = await res.json();
    return (json?.results ?? []).map((p: any) => ({
      _id: p._id,
      slug: p.slug,
      name: p.name,
      mainImageUrl: p.mainImageUrl,
      price: p.price,
      discountPrice: p.discountPrice,
      productCategory: p.productCategory,
    }));
  } catch {
    return [];
  }
}

/* Products for "Bestselling Sarees": the ones flagged Best Seller in the admin
 * panel first, then topped up with other products so a young catalogue (few or
 * none flagged yet) still fills the carousel. Same fail-safe as above. */
async function getBestSellers(): Promise<BestSellerItem[]> {
  const MIN_FILL = 8;
  const pick = (p: any): BestSellerItem => ({
    _id: p._id,
    slug: p.slug,
    name: p.name,
    mainImageUrl: p.mainImageUrl,
    price: p.price,
    discountPrice: p.discountPrice,
    productCategory: p.productCategory,
    brand: p.brand,
    isAvailable: p.isAvailable,
  });
  const load = async (query: string): Promise<any[]> => {
    const res = await fetch(
      `${SERVER_BASE_URL}/products/get-all?${query}&page=1`,
      withTimeout({ next: { revalidate: 300 } }),
    );
    if (!res.ok) return [];
    return (await res.json())?.results ?? [];
  };
  try {
    const flagged = await load("isBestSeller=true&size=12");
    if (flagged.length >= MIN_FILL) return flagged.map(pick);
    const seen = new Set(flagged.map((p) => p._id));
    const others = (await load("size=12")).filter((p) => !seen.has(p._id));
    return [...flagged, ...others].slice(0, 12).map(pick);
  } catch {
    return [];
  }
}

async function getHomePageContent(): Promise<HomePageContentResponse> {
  const res = await fetch(
    `${SERVER_BASE_URL}/homepage/get-all-home`,
    withTimeout({ next: { revalidate: 300 } }),
  );

  if (!res.ok) {
    notFound();
  }

  return res.json();
}

/* import LandingPageOverview from "../Components/LandingPage/LandingPageOverview/LandingPageOverview";
import { BASE_URL } from "@/environment/environment";
import HomepageLayout from "@/Layouts/HomepageLayout";
import { SingleBrand } from "@/services/bannerBrandCategoryServices";
import { SingleBlogDetails } from "@/services/blogServices";
import { cookies } from "next/headers";
import NotFound from "./not-found";
import { HomePageContentResponse } from "@/Components/LandingPage/LandingPageOverview/homePageContentTypes";
import { cache } from "react";

export default async function Home() {
  const [cookieStore, data, blogs, reviews, brands] = await Promise.all([
    cookies(),
    getHomePageContent(),
    getHomePageBlogs(),
    getHomePageReviews(),
    getHomePageBrands(),
  ]);
  const accessToken = cookieStore.get("GMK")?.value;

  return (
    <HomepageLayout>
      <LandingPageOverview
        accessToken={accessToken ? accessToken : ""}
        homepageContent={data.results}
        blogs={blogs}
        reviews={reviews}
        brands={brands}
      />
    </HomepageLayout>
  );
}

const getHomePageContent = cache(async (): Promise<HomePageContentResponse> => {
  const res = await fetch(`${BASE_URL}/homepage/get-all-home`, {
    next: { revalidate: 300 },
  });

  if (!res.ok) {
    NotFound();
    throw new Error("Failed to fetch data");
  }

  return res.json();
});

const getHomePageBlogs = cache(async (): Promise<SingleBlogDetails[]> => {
  const res = await fetch(`${BASE_URL}/blogs/get-all`, {
    next: { revalidate: 600 },
  });

  if (!res.ok) {
    return [];
  }

  const data: { results?: SingleBlogDetails[] } = await res.json();
  return data?.results ?? [];
});

const getHomePageReviews = cache(async (): Promise<HomeReview[]> => {
  const res = await fetch(`${BASE_URL}/review/get-all`, {
    next: { revalidate: 300 },
  });

  if (!res.ok) {
    return [];
  }

  const data: { reviews?: HomeReview[] } = await res.json();
  return data?.reviews ?? [];
});

const getHomePageBrands = cache(async (): Promise<SingleBrand[]> => {
  const res = await fetch(`${BASE_URL}/brands/get-all`, {
    next: { revalidate: 1800 },
  });

  if (!res.ok) {
    return [];
  }

  const data: { results?: SingleBrand[] } = await res.json();
  return data?.results ?? [];
});

interface HomeReview {
  _id: string;
  reviewerName: string;
  reviewMessage: string;
  reviewImage: string;
  rating: number;
  productId: {
    mainImageUrl: string;
    name: string;
    slug: string;
    _id: string;
  };
  createdAt: string;
}
 */
