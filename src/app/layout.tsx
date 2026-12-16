import DeferredThirdParties from "@/Components/Analytics/DeferredThirdParties";
import MetaPageView from "@/Components/MetaComponents/MetaPageView";
// import VisitorTracker from "@/Components/Analytics/VisitorTracker";
import SeasonalThemeLayer from "@/Components/SeasonalTheme/SeasonalThemeLayer";
import WelcomePopup from "@/Components/WelcomePopup/WelcomePopup";
import LocalDataProvider from "@/Context/LocalDataProvider";
import { IS_PRODUCTION, SERVER_BASE_URL } from "@/environment/environment";
import Providers from "@/hooks/Providers";
import { GetShopSettingsResponse } from "@/Types/public-types";
import { withTimeout } from "@/services/serverFetch";
import { getLayoutData, getUserScopedData } from "@/services/serverQueries";
import GetCustomerTrackUTMSource from "@/utils/CustomerPlatformSourceTrack";
import {
  localBusinessSchema,
  organizationSchema,
  websiteSchema,
} from "@/utils/seoSchema";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import React, { cache, Suspense } from "react";

/* Vendor CSS, imported here rather than from the components that use it.
 *
 * A stylesheet imported by a component module becomes its own chunk, and every
 * chunk is a separate render-blocking <link>. Swiper and react-loading-skeleton
 * were costing two extra round trips — 610ms and 210ms for 0.8 KiB and 5.7 KiB,
 * almost entirely latency. Imported from the root entry they merge into the one
 * stylesheet the page already has to fetch.
 *
 * These stay above `globals.css` so Tailwind utilities still win against them,
 * matching the order the old <SwiperStyles /> component produced. */
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/autoplay";
import "swiper/css/effect-fade";
import "swiper/css/scrollbar";
import "react-loading-skeleton/dist/skeleton.css";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const metaTitle =
  "Bongoboti | Buy Dhakai Jamdani, Tangail & Benarasi Sarees Online in Bangladesh";
const metaDescription =
  "Shop authentic Dhakai Jamdani, Tangail and Benarasi sarees online in Bangladesh at Bongoboti. Handloom silk, cotton and katan sarees for weddings, Eid, Puja and everyday wear, delivered across Bangladesh.";

export const metadata: Metadata = {
  metadataBase: new URL("https://bongoboti.com"),
  title: metaTitle,
  description: metaDescription,
  keywords: [
    "Bongoboti",
    "Bongoboti Bangladesh",
    "Saree Bangladesh",
    "Buy Saree Online BD",
    "Dhakai Jamdani Saree",
    "Jamdani Saree Price in Bangladesh",
    "Tangail Saree",
    "Tangail Saree Price",
    "Benarasi Saree",
    "Benarasi Saree Bangladesh",
    "Katan Saree",
    "Silk Saree BD",
    "Cotton Saree BD",
    "Handloom Saree Bangladesh",
    "Wedding Saree Bangladesh",
    "Eid Saree Collection",
    "Puja Saree",
    "Party Wear Saree BD",
    "Bangladeshi Saree Online Shop",
    "Bongoboti Saree",
  ],
  authors: [{ name: "Bongoboti" }],
  publisher: "Bongoboti",
  creator: "Bongoboti",
  openGraph: {
    title: metaTitle,
    description: metaDescription,
    url: "https://bongoboti.com/",
    siteName: "Bongoboti",
    images: ["https://bongoboti.com/images/og-image.jpg"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: metaTitle,
    description: metaDescription,
    images: ["https://bongoboti.com/images/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot:
      "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  },
};

/**
 * Nothing here is prerenderable: this layout reads the visitor's cookie, so
 * every route already rendered per request — the build table showed `ƒ` for all
 * 39 of them. Saying so up front keeps `next build` from rendering each page
 * once just to discover that, which is the phase that hung on the backend and
 * failed the deploy. No route changes behaviour; the build simply stops calling
 * the API 39 times to learn what it already knows.
 */
export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Everything `LocalDataProvider` used to fetch from the browser, fetched here
  // instead and handed to it as seed data: the public lookups (banners,
  // categories, brands, navbar offers, occasion and fabric filters) which are cached and shared
  // between visitors, and — for a signed-in visitor — their own header summary,
  // wishlist and cart, which are read with their cookie and never cached.
  const [siteSettings, layoutData, userData]: [
    GetShopSettingsResponse,
    Awaited<ReturnType<typeof getLayoutData>>,
    Awaited<ReturnType<typeof getUserScopedData>>,
  ] = await Promise.all([getShopData(), getLayoutData(), getUserScopedData()]);

  return (
    <html lang="en">
      {/* {IS_PRODUCTION &&
        siteSettings?.result?.gtmIds?.map((id: string) => (
          <GoogleTagManager key={id} gtmId={id} />
        ))} */}
      <head>
        {process.env.NEXT_PUBLIC_AWS_IMAGE_URL && (
          <link
            rel="preconnect"
            href={process.env.NEXT_PUBLIC_AWS_IMAGE_URL}
            crossOrigin=""
          />
        )}
        {/* {IS_PRODUCTION && (
          <>
            <link
              rel="preconnect"
              href="https://www.googletagmanager.com"
              crossOrigin=""
            />
            <link rel="dns-prefetch" href="//www.googletagmanager.com" />
            <link
              rel="preconnect"
              href="https://www.google-analytics.com"
              crossOrigin=""
            />
            <link rel="dns-prefetch" href="//www.google-analytics.com" />
            <link
              rel="preconnect"
              href="https://www.clarity.ms"
              crossOrigin=""
            />
            <link rel="dns-prefetch" href="//www.clarity.ms" />
          </>
        )} */}
        {process.env.NEXT_PUBLIC_FACEBOOK_DOMAIN_VERIFICATION && (
          <meta
            name="facebook-domain-verification"
            content={process.env.NEXT_PUBLIC_FACEBOOK_DOMAIN_VERIFICATION}
          />
        )}
        {process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION && (
          <meta
            name="google-site-verification"
            content={process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION}
          />
        )}

        {/* {siteSettings?.result?.googleTagManagerIds?.map((id: string) => (
          <React.Fragment key={id}>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${id}`}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${id ?? ""}');
            `,
              }}
            />
          </React.Fragment>
        ))} */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </head>
      <body className={`${inter.className} ${inter.variable}`} suppressHydrationWarning>
        {IS_PRODUCTION && (
          <noscript>
            {siteSettings?.result?.gtmIds?.map((id: string) => (
              <iframe
                src={`https://www.googletagmanager.com/ns.html?id=${id}`}
                height="0"
                width="0"
                style={{ display: "none", visibility: "hidden" }}
                key={id}
              />
            ))}
          </noscript>
        )}

        <Providers>
          <LocalDataProvider
            shopSettings={siteSettings.result}
            layoutData={layoutData}
            userData={userData}
          >
            <main>
              {children}
              <WelcomePopup />
            </main>
            {/* Admin → Settings → Seasonal theme; renders nothing for "none". */}
            <SeasonalThemeLayer theme={siteSettings?.result?.seasonalTheme} />
          </LocalDataProvider>
        </Providers>
        <Suspense fallback={null}>
          <GetCustomerTrackUTMSource />
        </Suspense>
        {/* Server-side PageView. Does not wait for GTM, so it still reports a
            visit that ends before any interaction. */}
        <MetaPageView />
        {/* <Suspense fallback={null}>
          <VisitorTracker />
        </Suspense> */}
      </body>
      {IS_PRODUCTION && (
        <DeferredThirdParties
          gtmIds={siteSettings?.result?.gtmIds}
          gaIds={siteSettings?.result?.googleTagManagerIds}
          clarityId={process.env.NEXT_PUBLIC_CLARITY_ID}
        />
      )}
    </html>
  );
}

const getShopData = cache(async () => {
  try {
    const res = await fetch(
      `${SERVER_BASE_URL}/settings/get-all`,
      // 5 minutes, so a theme or setting change shows up quickly.
      withTimeout({ next: { revalidate: 300 } }),
    );

    if (!res.ok) {
      throw new Error("Failed to fetch shop settings");
    }

    return res.json();
  } catch {
    return { result: null };
  }
});
