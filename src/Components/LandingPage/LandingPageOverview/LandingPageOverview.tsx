"use client";
import ProductsListSkeleton from "@/Components/ReusableComponents/Loaders/ProductListSkeleton";
import TitleViewer from "@/Components/ReusableComponents/TitleViewer/TitleViewer";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { gtmDataLayerDataPass } from "@/lib/gtm";
import { ROUTES } from "@/Routes";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Suspense, useContext, useEffect } from "react";
import MainCategories from "../FeaturedCategories/MainCategories";
import ShopByOccasion from "../ShopByOccasion/ShopByOccasion";
import ShopByFabric from "../ShopByFabric/ShopByFabric";
import BestSellersCarousel, {
  BestSellerItem,
} from "../BestSellers/BestSellersCarousel";
import NewCollectionShowcase, {
  NewCollectionItem,
} from "../NewCollection/NewCollectionShowcase";
/* Imported directly, not via `next/dynamic`.
 *
 * A dynamic import puts the section behind a Suspense boundary, so the streamed
 * HTML paints a 256px `h-64` placeholder and then swaps in a banner, a
 * countdown and ten product cards — several times taller. That swap was two of
 * the three layout shifts Lighthouse measured (0.063 each, on the
 * `mt-4 md:mt-8` wrappers), and it pushed the footer down for the third. The
 * offers sit in the first viewport and always render, so there was nothing to
 * defer: rendering them in the shell removes the placeholder and the swap. */
import SpecialOfferSection from "./SpecialOfferSection";
import FilmBanner from "../FilmBanner/FilmBanner";
import {
  HomepageBlogCard,
  HomepageReviewCard,
  HomepageViewContent,
  HomepageViewSection,
} from "./homePageContentTypes";

const LazyFeaturedCategories = dynamic(
  () => import("../FeaturedCategories/FeaturedCategories"),
  {
    loading: () => (
      <div className="mt-2 h-32 w-full animate-pulse rounded-2xl bg-gray-100 md:mt-4" />
    ),
  },
);

const LazyHomepageSingleContentWithApi = dynamic(
  () => import("./HomepageSingleContentWithApi"),
  {
    loading: () => (
      <div className="mt-4 h-96 w-full animate-pulse rounded-2xl bg-gray-100 md:mt-8" />
    ),
  },
);

const LazyHomePageCustomerReviews = dynamic(
  () => import("./HomePageCustomerReviews"),
  {
    loading: () => (
      <div className="mt-8 h-64 w-full animate-pulse rounded-2xl bg-gray-100" />
    ),
  },
);

const LazyBlogAndOVideoSection = dynamic(
  () => import("../BlogAndOVideoSection/BlogAndOVideoSection"),
  {
    loading: () => (
      <div className="mt-8 h-80 w-full animate-pulse rounded-2xl bg-gray-100" />
    ),
  },
);

const LazyBrandListCarousel = dynamic(
  () =>
    import(
      "@/Components/ReusableComponents/BrandListCarousel/BrandListCarousel"
    ),
  {
    loading: () => (
      <div className="mt-8 h-64 w-full animate-pulse rounded-2xl bg-gray-100" />
    ),
  },
);

const LazyHomePageBottomSection = dynamic(
  () => import("./HomePageBottomSection"),
  {
    loading: () => (
      <div className="h-64 w-full animate-pulse rounded-2xl bg-gray-100" />
    ),
  },
);

interface Props {
  accessToken: string;
  /* All four are built on the server in `app/page.tsx`, trimmed to the fields
   * rendered below — see the comments there on why the shape is this narrow. */
  homepageContent?: HomepageViewContent;
  reviews?: HomepageReviewCard[];
  blogs?: HomepageBlogCard[];
  /* Newest "New Arrival" products for the showcase under the hero. */
  newCollection?: NewCollectionItem[];
  /* Best sellers (topped up with other products) for the coverflow carousel. */
  bestSellers?: BestSellerItem[];
}

// https://i.ibb.co/Dwrf42K/365925207-257516197136005-3985834772567110265-n.jpg

// create one simplest api for home page by adding all products in one single api and try to make it server side
const LandingPageOverview = ({
  accessToken,
  homepageContent,
  reviews,
  blogs,
  newCollection,
  bestSellers,
}: Props) => {
  const router = useRouter();
  const { userHeaderDetails }: ContextDataType = useContext(LocalDataContext);

  useEffect(() => {
    const data = {
      event: "page_view",
      url: window.location.href,
      value: 0,
      user_log_in_status: userHeaderDetails?.userDetails?.name
        ? "logged in"
        : "not logged in",
      user_id: userHeaderDetails?.userDetails?._id ?? "",
      user_name: userHeaderDetails?.userDetails?.name ?? "",
      user_phone_number: userHeaderDetails?.userDetails?.mobileNumber ?? "",
      user_email: userHeaderDetails?.userDetails?.email ?? "",
      user_zip: userHeaderDetails?.userDetails?.zipCode ?? "",
      user_district: userHeaderDetails?.userDetails?.district ?? "",
      items: null,
    };
    gtmDataLayerDataPass(data);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      {/* The admin's banner slider is hidden while the film is up. To bring it
          back: <LandingPageBannerTwo banners={homepageContent?.banners} /> from
          "../LandingPageBanner/LandingPageBannerTwo". */}
      <FilmBanner
        priority
        film="saree-models-*-v2"
        alt="A smiling woman in a lavender embroidered outfit and gold jewellery"
        title="Wear your elegance"
        link={{ href: ROUTES.PRODUCTS.HOME, label: "Shop sarees" }}
        frameClass="sm:aspect-video lg:aspect-[20/9] lg:max-h-[calc(100svh-150px)] lg:min-h-[420px]"
        filmClass="sm:object-[50%_20%]"
      />
      <div className="px-2 sm:px-6 md:px-6 lg:px-20 xl:px-28 2xl:px-32">
        <NewCollectionShowcase items={newCollection} />
      </div>
      <div className="mt-8 md:mt-12">
        <FilmBanner
          film="saree-hero-*-v1"
          alt="A bride in a white and red laal par silk saree with gold jewellery"
          title="Every weave, up close"
          link={{ href: ROUTES.CATEGORIES, label: "See all categories" }}
          frameClass="sm:aspect-video lg:aspect-[8/3]"
          filmClass="sm:object-[72%_50%]"
        />
      </div>
      <div className="px-2 sm:px-6 md:px-6 lg:px-20 xl:px-28 2xl:px-32">
        <BestSellersCarousel items={bestSellers} />
        <div className="mt-2 md:mt-4">
          <TitleViewer
            titleOne="Top"
            titleTwo="Categories"
            seeAllButton={false}
            handleClick={() => router.push(ROUTES.PRODUCTS.HOME)}
          />
          <MainCategories categories={homepageContent?.productTypes} />
        </div>

        {/* <div className="mt-1 hidden md:mt-4 md:block">
          <ProductTypes />
        </div> */}
        {homepageContent?.specialOfferData?.map((single) => (
          <div className="mt-4 md:mt-8" key={single._id}>
            <SpecialOfferSection
              specialOffer={single}
              accessToken={accessToken}
            />
          </div>
        ))}

        {/*  <div className="mt-4 md:mt-8">
          <TitleViewer
            titleOne="Vibes Everyone"
            titleTwo="Loves"
            seeAllButton={false}
            handleClick={() => router.push("/offers")}
          />
          <LazyReelsVideos accessToken={accessToken} />
        </div> */}

        {/* Right before the category sections. */}
        <div className="mt-8 md:mt-12">
          <ShopByOccasion />
        </div>

        <div className="mt-8 md:mt-12">
          <ShopByFabric />
        </div>

        <div>
          <Suspense fallback={<ProductsListSkeleton />}>
            {homepageContent?.homePageSections?.length
              ? homepageContent?.homePageSections?.map(
                  (single: HomepageViewSection) => (
                    <LazyHomepageSingleContentWithApi
                      key={single._id}
                      singleHomeContent={single}
                      products={single.products}
                      accessToken={accessToken}
                    />
                  ),
                )
              : ""}
          </Suspense>
        </div>
        <div className="mt-8">
          <LazyHomePageCustomerReviews reviews={reviews} />
        </div>
        <div className="mt-8">
          <LazyBlogAndOVideoSection blogs={blogs} />
        </div>
        {/* <div className="mt-2 md:mt-4">
          <TitleViewer
            titleOne="Featured"
            titleTwo="Categories"
            seeAllButton={true}
            handleClick={() => router.push(ROUTES.CATEGORIES)}
          />
          <LazyFeaturedCategories categories={homepageContent?.categories} />
        </div> */}
        {/* <div className="mt-8">
          <TitleViewer
            titleOne="Shop From"
            titleTwo="Brand"
            seeAllButton={true}
            handleClick={() => router.push(ROUTES.BRANDS.HOME)}
          />
          <LazyBrandListCarousel />
        </div> */}
      </div>
      <div>
        <LazyHomePageBottomSection />
      </div>
    </div>
  );
};

export default LandingPageOverview;
