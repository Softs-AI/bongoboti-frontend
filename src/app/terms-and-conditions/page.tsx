import TitleViewer from "@/Components/ReusableComponents/TitleViewer/TitleViewer";
import ShopLayout from "@/Layouts/ShopLayout";
import { Metadata } from "next";
import ContactLines from "@/Components/ReusableComponents/ContactLines/ContactLines";
import { getContactInfo } from "@/services/shopSettings";
import React from "react";

export const metadata: Metadata = {
  title: "Terms & Conditions | Bongoboti Sarees",
  description:
    "Read the Terms and Conditions of Bongoboti. Learn about our policies regarding orders, pricing, shipping, returns, intellectual property, and website usage.",
  keywords: [
    "Terms and Conditions",
    "Bongoboti Terms",
    "Bongoboti policies",
    "saree online shopping terms",
    "Bangladesh e-commerce terms",
    "website usage policy",
  ],
  openGraph: {
    title: "Terms & Conditions | Bongoboti Sarees",
    description:
      "Read the Terms and Conditions of Bongoboti. Learn about our policies regarding orders, pricing, shipping, returns, intellectual property, and website usage.",
    url: "https://bongoboti.com/terms-and-conditions",
    siteName: "Bongoboti",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms & Conditions | Bongoboti Sarees",
    description:
      "Read the Terms and Conditions of Bongoboti. Learn about our policies regarding orders, pricing, shipping, returns, intellectual property, and website usage.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot:
      "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  },
  alternates: {
    canonical: "https://bongoboti.com/terms-and-conditions",
  },
};
const TermsAndConditions = async () => {
  // Email, WhatsApp and phone: admin → Shop Settings.
  const contact = await getContactInfo();
  return (
    <ShopLayout>
      <div className="pb-14">
        {/*  <TitleViewer
          titleOne="Terms And Conditions"
          titleTwo=""
          seeAllButton={false}
        /> */}
        <section className="container mx-auto mt-6 px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-2xl border border-cyan-100 bg-gradient-to-br from-cyan-50 via-white to-sky-50 shadow-sm">
            <div className="p-6 sm:p-8">
              <h1 className="text-2xl font-bold leading-tight text-gray-900 sm:text-3xl">
                শর্তাবলী (Terms & Conditions)
              </h1>
              <p className="mt-2 text-sm text-gray-600 sm:text-base">
                সর্বশেষ আপডেট: ১ এপ্রিল, ২০২৬
              </p>
              <p className="mt-1 text-sm text-gray-600 sm:text-base">
                প্রযোজ্য: Bongoboti (bongoboti.com) ওয়েবসাইটের ব্যবহারকারীদের
                জন্য
              </p>
              <p className="mt-4 text-base leading-7 text-gray-700 sm:text-lg">
                Bongoboti-তে আপনাকে স্বাগতম। এই শর্তাবলী Bongoboti ওয়েবসাইট,
                সেবা এবং অনলাইন স্টোর ব্যবহারের নিয়ম ও নীতিমালা নির্ধারণ করে।
                আমাদের ওয়েবসাইট ব্যবহার করা, পণ্য অর্ডার করা অথবা আমাদের সেবার
                সাথে যুক্ত হওয়ার মাধ্যমে আপনি এই শর্তাবলী মেনে নিতে সম্মত
                হচ্ছেন। যদি আপনি এই শর্তাবলীর কোনো অংশের সাথে একমত না হন, তাহলে
                অনুগ্রহ করে আমাদের ওয়েবসাইট ব্যবহার করবেন না।
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-6">
            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ১. কোম্পানির পরিচিতি
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                Bongoboti একটি অনলাইন শাড়ির দোকান, যেখানে ঢাকাই জামদানি,
                টাঙ্গাইল ও বেনারসি শাড়ি বিক্রি করা হয়। এই ওয়েবসাইটে বিক্রিত
                সকল শাড়ি অরিজিনাল এবং নির্ভরযোগ্য উৎস থেকে সংগ্রহ করা হয়।
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ২. শর্তাবলীর গ্রহণযোগ্যতা
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                Bongoboti.com ব্যবহার করা, যেমন ওয়েবসাইট ব্রাউজ করা, পণ্য কেনা
                বা অর্ডার করা - এসবের মাধ্যমে আপনি এই শর্তাবলী এবং ভবিষ্যতে করা
                যেকোনো আপডেট বা পরিবর্তন মেনে নিতে সম্মত হন। আমাদের সেবা ব্যবহার
                চালিয়ে গেলে তা আপডেট হওয়া শর্তাবলীর প্রতি আপনার সম্মতির ইঙ্গিত
                দেয়।
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৩. অর্ডার, মূল্য ও পেমেন্ট
              </h2>
              <ul className="mt-4 space-y-3 text-base leading-7 text-gray-700">
                <li>
                  সব অর্ডার পর্যালোচনা, অনুমোদন এবং পণ্যের প্রাপ্যতার উপর
                  নির্ভরশীল।
                </li>
                <li>
                  ওয়েবসাইটে প্রদর্শিত পণ্যের মূল্য প্রমোশন, সরবরাহ পরিস্থিতি বা
                  বাজার পরিস্থিতি অনুযায়ী পূর্ব ঘোষণা ছাড়াই পরিবর্তিত হতে পারে।
                </li>
                <li>পণ্য গ্রহণের সময় সম্পূর্ণ অর্থ পরিশোধ করতে হবে।</li>
                <li>
                  আমাদের ওয়েবসাইটে উল্লেখিত অনুমোদিত পেমেন্ট পদ্ধতি (যেমন: কার্ড
                  পেমেন্ট, মোবাইল ব্যাংকিং ইত্যাদি) গ্রহণ করা হয়।
                </li>
              </ul>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৪. শিপিং ও ডেলিভারি
              </h2>
              <ul className="mt-4 space-y-3 text-base leading-7 text-gray-700">
                <li>
                  ডেলিভারি চার্জ এবং সময় ডেলিভারি ঠিকানা ও সেবার ধরন অনুযায়ী
                  ভিন্ন হতে পারে।
                </li>
                <li>
                  প্রদত্ত ডেলিভারি সময় আনুমানিক, যা স্টক, লজিস্টিক বিলম্ব বা
                  অন্যান্য কারণে পরিবর্তিত হতে পারে।
                </li>
                <li>
                  গ্রাহকদের সঠিক শিপিং তথ্য প্রদান করতে হবে। ভুল ঠিকানার কারণে
                  ডেলিভারি বিলম্ব হলে Bongoboti দায়ী থাকবে না।
                </li>
              </ul>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৫. রিটার্ন ও রিফান্ড নীতি
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                Bongoboti শুধুমাত্র নিম্নলিখিত ক্ষেত্রে রিটার্ন ও রিফান্ড
                অনুমোদন করে:
              </p>
              <ul className="mt-3 space-y-3 text-base leading-7 text-gray-700">
                <li>পণ্য ড্যামেজড, ত্রুটিপূর্ণ বা ভুল পণ্য হলে</li>
                <li>
                  পণ্য পাওয়ার ৭ কর্মদিবসের মধ্যে ছবি বা ভিডিওসহ আমাদের জানালে
                </li>
                <li>শাড়ি পরা বা ধোয়া হয়নি এবং মূল প্যাকেজিংসহ থাকলে</li>
                <li>সেল বা ডিসকাউন্টেড পণ্য সাধারণত রিফান্ডযোগ্য নয়।</li>
                <li>
                  রিটার্ন করা পণ্য পরীক্ষা করার পর অনুমোদন দিলে রিফান্ড
                  প্রক্রিয়া সম্পন্ন করা হবে।
                </li>
              </ul>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৬. অর্ডার বাতিল
              </h2>
              <ul className="mt-4 space-y-3 text-base leading-7 text-gray-700">
                <li>
                  অর্ডার শুধুমাত্র Pending স্ট্যাটাসে থাকলে বাতিল করা যাবে।
                </li>
                <li>
                  অর্ডার প্রসেসিং বা শিপমেন্ট শুরু হয়ে গেলে বাতিল করা সম্ভব নয়।
                </li>
                {contact.email ? (
                  <li>
                    অর্ডার বাতিলের জন্য ইমেইল করুন:{" "}
                    <a
                      href={contact.emailHref}
                      className="underline-offset-2 hover:underline"
                    >
                      {contact.email}
                    </a>
                  </li>
                ) : null}
                {contact.phone ? (
                  <li>
                    অথবা কল করুন:{" "}
                    <a
                      href={contact.phoneHref}
                      className="underline-offset-2 hover:underline"
                    >
                      {contact.phoneDisplay}
                    </a>
                  </li>
                ) : null}
              </ul>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৭. দায়বদ্ধতার সীমাবদ্ধতা
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                Bongoboti এবং তার সহযোগী প্রতিষ্ঠানগুলো দায়ী থাকবে না:
              </p>
              <ul className="mt-3 space-y-3 text-base leading-7 text-gray-700">
                <li>
                  ওয়েবসাইট বা পণ্য ব্যবহারের কারণে হওয়া পরোক্ষ, আকস্মিক বা বিশেষ
                  ক্ষতির জন্য
                </li>
                <li>
                  তৃতীয় পক্ষের ডেলিভারি সার্ভিস বা লজিস্টিক পার্টনারের কারণে
                  হওয়া বিলম্ব বা ক্ষতির জন্য
                </li>
              </ul>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৮. মেধাস্বত্ব অধিকার
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                Bongoboti.com-এর সকল কনটেন্ট যেমন: লেখা, লোগো, ছবি, পণ্যের
                বিবরণ, ডিজাইন - এসব Bongoboti-এর মালিকানাধীন বা লাইসেন্সপ্রাপ্ত
                এবং কপিরাইট ও ট্রেডমার্ক আইনের মাধ্যমে সুরক্ষিত। অনুমতি ছাড়া এসব
                কনটেন্ট ব্যবহার করা সম্পূর্ণ নিষিদ্ধ।
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৯. গোপনীয়তা ও ডাটা সুরক্ষা
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                আপনার ব্যক্তিগত তথ্য আমাদের Privacy Policy অনুযায়ী সম্পূর্ণ
                গোপনীয়তার সাথে সংরক্ষণ করা হয়। ওয়েবসাইট ব্যবহার করার মাধ্যমে
                আপনি Privacy Policy-এর শর্তাবলী মেনে নিতে সম্মত হন।
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ১০. প্রযোজ্য আইন ও বিচারব্যবস্থা
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                এই শর্তাবলী বাংলাদেশের আইন অনুযায়ী পরিচালিত হবে। এই শর্তাবলী
                সম্পর্কিত যেকোনো বিরোধ বাংলাদেশের আদালতের এখতিয়ারের আওতায়
                নিষ্পত্তি করা হবে।
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ১১. শর্তাবলীর পরিবর্তন
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                Bongoboti যেকোনো সময় এই শর্তাবলী আপডেট, সংশোধন বা পরিবর্তন করার
                অধিকার সংরক্ষণ করে। ওয়েবসাইটে প্রকাশিত হওয়ার সাথে সাথেই নতুন
                শর্ত কার্যকর হবে।
              </p>
            </article>

            <article className="rounded-2xl border border-cyan-100 bg-cyan-50 p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-cyan-900 sm:text-2xl">
                ১২. যোগাযোগ
              </h2>
              <p className="mt-4 text-base leading-7 text-cyan-900">
                এই শর্তাবলী সম্পর্কিত কোনো প্রশ্ন বা অনুরোধ থাকলে যোগাযোগ করুন:
              </p>
              <ul className="mt-3 space-y-2 text-base leading-7 text-cyan-900">
                <ContactLines contact={contact} />
              </ul>
            </article>
          </div>
        </section>
      </div>
    </ShopLayout>
  );
};

export default TermsAndConditions;
