import GrammokitchenLanding from "@/Components/DirectBuyLandingPage/LandingPageDesignFour/GrammokitchenLanding";
import LandingPageEightOverview from "@/Components/DirectBuyLandingPage/LandingPageDesignEight/LandingPageEightOverview";
import LandingPageSevenOverview from "@/Components/DirectBuyLandingPage/LandingPageDesignSeven/LandingPageSevenOverview";
import LandingPageSixOverview from "@/Components/DirectBuyLandingPage/LandingPageDesignSix/LandingPageSixOverview";
import LandingPageThreeOverview from "@/Components/DirectBuyLandingPage/LandingPageDesignThree/LandingPageThreeOverview";
import LandingPageTwoOverview from "@/Components/DirectBuyLandingPage/LandingPageDesignTwo/LandingPageTwoOverview";
import LandingPageOneOverview from "@/Components/DirectBuyLandingPage/LangingPageDesignOne/LandingPageOneOverview";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ROUTES } from "@/Routes";
import { LandingPageProductDetailsResponse } from "@/Types/landingPageProductType";
import { BASE_URL } from "@/environment/environment";
import { Metadata } from "next";
import { redirect } from "next/navigation";

interface Props {
  params: Promise<{ slug: string }>;
}

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { slug } = await params;
  const data: LandingPageProductDetailsResponse = await getData(slug);
  const pageTitle =
    data?.result?.title || data?.result?.productDetails?.name;
  const pageDescription =
    data?.result?.content?.heroDescription ||
    data?.result?.productDetails?.details;
  return {
    title: pageTitle,
    description: pageDescription,
    // These are ad destinations, reached with utm/fbclid/gclid attached. Without
    // a canonical, each tracked variant is a separate URL competing with the
    // product page that carries the real schema — so they are pointed there.
    // Switch this to `robots: { index: false, follow: true }` instead if a
    // campaign page should never rank on its own.
    alternates: {
      canonical: `https://bongoboti.com/landingpage/${slug}`,
    },
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      images: [
        generateProductImage(
          data?.result?.imageUrl || data?.result?.productDetails?.mainImageUrl,
        ),
      ],
    },
  };
};

const DirectBuyPage = async ({ params }: Props) => {
  const { slug } = await params;
  const data: LandingPageProductDetailsResponse = await getData(slug);
  const theme = data?.result?.selectedTheme;

  let content;

  switch (theme) {
    case 1:
    default:
      content = <LandingPageOneOverview productDetails={data.result} />;
      break;
    case 2:
      content = <LandingPageTwoOverview productDetails={data.result} />;
      break;
    case 3:
      content = <LandingPageThreeOverview productDetails={data.result} />;
      break;
    case 4:
      content = <GrammokitchenLanding productDetails={data.result} />;
      break;
    case 6:
      content = <LandingPageSixOverview productDetails={data.result} />;
      break;
    case 7:
      content = <LandingPageSevenOverview productDetails={data.result} />;
      break;
    case 8:
      content = <LandingPageEightOverview productDetails={data.result} />;
      break;
  }

  return <div>{content}</div>;
};

export default DirectBuyPage;

async function getData(productId: string) {
  const res = await fetch(
    `${BASE_URL}/landing-page-product/single/${productId}`,
    {
      // cache: "no-cache",
      next: { revalidate: 0 },
    },
  );

  if (!res.ok) {
    // notFound();
    // throw new Error("Failed to fetch data");
    redirect(ROUTES.PRODUCTS.VIEW(productId));
  }

  return res.json();
}
