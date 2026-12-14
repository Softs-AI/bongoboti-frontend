import ReferAndEarnOverview from "@/Components/ReferAndEarn/ReferAndEarnOverview";
import { referContent } from "@/Components/ReferAndEarn/referContent";
import ShopLayout from "@/Layouts/ShopLayout";
import { Metadata } from "next";

const TITLE = "Refer & Earn — Give 5%, Get 5% | Bongoboti";
const DESCRIPTION =
  "Share your Bongoboti referral code: friends get 5% off their first order, and you earn 5% of every order they place — for life. Plus 1% on your own orders. Redeem your points at checkout — 1 point = ৳1.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://bongoboti.com/refer-and-earn" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://bongoboti.com/refer-and-earn",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const ReferAndEarnPage = async ({ searchParams }: Props) => {
  const { lang } = await searchParams;
  // ?lang=bn links straight to the Bangla version (e.g. for Facebook posts).
  const initialLang = lang === "bn" ? "bn" : "en";

  // Both languages' FAQs, so search engines see the Bangla answers too.
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [...referContent.en.faqs, ...referContent.bn.faqs].map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <ShopLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <ReferAndEarnOverview initialLang={initialLang} />
    </ShopLayout>
  );
};

export default ReferAndEarnPage;
