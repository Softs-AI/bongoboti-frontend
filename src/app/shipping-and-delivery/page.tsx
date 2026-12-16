import TitleViewer from "@/Components/ReusableComponents/TitleViewer/TitleViewer";
import ShopLayout from "@/Layouts/ShopLayout";
import { Metadata } from "next";
import ContactLines from "@/Components/ReusableComponents/ContactLines/ContactLines";
import { getContactInfo } from "@/services/shopSettings";
import React from "react";

export const metadata: Metadata = {
  title: "Shipping & Delivery Policy | Bongoboti Sarees",
  description:
    "Learn about Bongoboti's Shipping and Delivery Policy. Find out about our processing times, delivery coverage across Bangladesh, estimated times, and shipping charges.",
  keywords: [
    "Shipping Policy",
    "Delivery Policy",
    "Bongoboti shipping",
    "Bongoboti delivery",
    "saree delivery Bangladesh",
    "order tracking",
    "fast saree delivery",
  ],
  openGraph: {
    title: "Shipping & Delivery Policy | Bongoboti Sarees",
    description:
      "Learn about Bongoboti's Shipping and Delivery Policy. Find out about our processing times, delivery coverage across Bangladesh, estimated times, and shipping charges.",
    url: "https://bongoboti.com/shipping-and-delivery",
    siteName: "Bongoboti",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shipping & Delivery Policy | Bongoboti Sarees",
    description:
      "Learn about Bongoboti's Shipping and Delivery Policy. Find out about our processing times, delivery coverage across Bangladesh, estimated times, and shipping charges.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot:
      "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  },
  alternates: {
    canonical: "https://bongoboti.com/shipping-and-delivery",
  },
};
const ShippingAndDelivery = async () => {
  // Email, WhatsApp and phone: admin → Shop Settings.
  const contact = await getContactInfo();
  return (
    <ShopLayout>
      <div className="pb-14">
        {/* <TitleViewer
          titleOne="Shipping And Delivery"
          titleTwo=""
          seeAllButton={false}
        /> */}
        <section className="container mx-auto mt-6 px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-teal-50 shadow-sm">
            <div className="p-6 sm:p-8">
              <h1 className="text-2xl font-bold leading-tight text-gray-900 sm:text-3xl">
                শিপিং নীতি (Shipping Policy)
              </h1>
              <p className="mt-2 text-sm text-gray-600 sm:text-base">
                সর্বশেষ আপডেট: ১ এপ্রিল, ২০২৬
              </p>
              <p className="mt-4 text-base leading-7 text-gray-700 sm:text-lg">
                Bongoboti থেকে কেনাকাটা করার জন্য ধন্যবাদ। এই শিপিং নীতিতে
                www.bongoboti.com-এ করা অর্ডার কীভাবে প্রসেস, পাঠানো এবং
                ডেলিভারি করা হয় তা ব্যাখ্যা করা হয়েছে। আমাদের লক্ষ্য হলো
                বাংলাদেশের সকল গ্রাহকের জন্য বিশ্বস্ত ও স্বচ্ছ ডেলিভারি সেবা
                প্রদান করা। Bongoboti-তে অর্ডার করার মাধ্যমে আপনি এই শিপিং নীতির
                শর্তাবলী মেনে নিতে সম্মত হচ্ছেন।
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-6">
            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ১. অর্ডার প্রসেসিং সময়
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                Bongoboti-তে করা সকল অর্ডার পেমেন্ট কনফার্ম হওয়ার পর ১-২
                কার্যদিবসের মধ্যে প্রসেস করা হয়।
              </p>
              <p className="mt-3 text-base leading-7 text-gray-700">
                অর্ডার প্রসেসিংয়ের মধ্যে রয়েছে:
              </p>
              <ul className="mt-3 space-y-2 text-base leading-7 text-gray-700">
                <li>অর্ডার যাচাই (Order verification)</li>
                <li>পণ্যের গুণগত মান পরীক্ষা (Quality checking)</li>
                <li>প্যাকেজিং</li>
                <li>ডেলিভারির জন্য প্রস্তুতি</li>
              </ul>
              <p className="mt-3 text-base leading-7 text-gray-700">
                সপ্তাহান্ত বা সরকারি ছুটির দিনে করা অর্ডার পরবর্তী কার্যদিবসে
                প্রসেস করা হবে।
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ২. ডেলিভারি কভারেজ
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                Bongoboti বর্তমানে বাংলাদেশের সকল প্রধান শহর ও অঞ্চলে বিশ্বস্ত
                কুরিয়ার ও লজিস্টিক পার্টনারের মাধ্যমে ডেলিভারি করে। লোকেশন এবং
                কুরিয়ারের প্রাপ্যতার উপর ভিত্তি করে ডেলিভারি সেবা ভিন্ন হতে
                পারে।
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৩. আনুমানিক ডেলিভারি সময়
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                ডেলিভারির সময় গ্রাহকের অবস্থান অনুযায়ী ভিন্ন হতে পারে।
              </p>
              <ul className="mt-3 space-y-2 text-base leading-7 text-gray-700">
                <li>ঢাকার ভিতরে: ১-৩ কার্যদিবস</li>
                <li>ঢাকার বাইরে: ২-৫ কার্যদিবস</li>
              </ul>
              <p className="mt-3 text-base leading-7 text-gray-700">
                দয়া করে মনে রাখবেন, ডেলিভারির সময় আনুমানিক এবং নিম্নলিখিত কারণে
                পরিবর্তিত হতে পারে:
              </p>
              <ul className="mt-3 space-y-2 text-base leading-7 text-gray-700">
                <li>কুরিয়ার বিলম্ব</li>
                <li>আবহাওয়া পরিস্থিতি</li>
                <li>সরকারি ছুটি</li>
                <li>লজিস্টিক সমস্যা</li>
              </ul>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৪. শিপিং চার্জ
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                শিপিং চার্জ ডেলিভারি লোকেশন এবং অর্ডারের আকারের উপর নির্ভর করে।
                সাধারণত:
              </p>
              <ul className="mt-3 space-y-2 text-base leading-7 text-gray-700">
                <li>ঢাকার ভিতরে: স্ট্যান্ডার্ড ডেলিভারি চার্জ</li>
                <li>ঢাকার বাইরে: কুরিয়ার ডেলিভারি চার্জ</li>
              </ul>
              <p className="mt-3 text-base leading-7 text-gray-700">
                আপনার অর্ডার নিশ্চিত করার আগে চেকআউট পেজে সঠিক শিপিং চার্জ
                দেখানো হবে।
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৫. অর্ডার ট্র্যাকিং
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                আপনার অর্ডার পাঠানো হলে আপনি SMS, Email বা WhatsApp-এর মাধ্যমে
                ট্র্যাকিং আপডেট পাবেন। এই ট্র্যাকিং তথ্য ব্যবহার করে আপনি
                কুরিয়ার সার্ভিসের মাধ্যমে আপনার ডেলিভারির বর্তমান অবস্থা জানতে
                পারবেন।
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৬. ডেলিভারি চেষ্টা
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                আমাদের কুরিয়ার পার্টনাররা একাধিকবার ডেলিভারি করার চেষ্টা করতে
                পারে। যদি ডেলিভারির সময় গ্রাহক উপস্থিত না থাকেন:
              </p>
              <ul className="mt-3 space-y-2 text-base leading-7 text-gray-700">
                <li>কুরিয়ার গ্রাহকের সাথে যোগাযোগ করতে পারে</li>
                <li>ডেলিভারি পুনরায় নির্ধারণ করা হতে পারে</li>
                <li>
                  বারবার ব্যর্থ হলে অর্ডার Bongoboti-তে ফেরত পাঠানো হতে পারে
                </li>
              </ul>
              <p className="mt-3 text-base leading-7 text-gray-700">
                ডেলিভারি বিলম্ব এড়াতে সঠিক ফোন নম্বর এবং ঠিকানা প্রদান করুন।
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৭. বিলম্বিত বা হারানো প্যাকেজ
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                Bongoboti নির্ভরযোগ্য ডেলিভারি পার্টনারদের সাথে কাজ করে, তবে
                কখনও কখনও বাহ্যিক কারণে বিলম্ব হতে পারে। Bongoboti কুরিয়ারের
                বিলম্বের জন্য সরাসরি দায়ী নয়, তবে আমরা গ্রাহকদের ডেলিভারি
                ট্র্যাক ও সমস্যা সমাধানে সহায়তা করব। যদি আপনার অর্ডার দীর্ঘ সময়
                ধরে বিলম্বিত বা হারিয়ে গেছে বলে মনে হয়, অনুগ্রহ করে আমাদের
                সাপোর্ট টিমের সাথে যোগাযোগ করুন।
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৮. ভুল শিপিং তথ্য
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                অর্ডার করার সময় গ্রাহকদের অবশ্যই সঠিক ডেলিভারি তথ্য প্রদান করতে
                হবে। নিম্নলিখিত কারণে ডেলিভারি ব্যর্থ হলে Bongoboti দায়ী থাকবে
                না:
              </p>
              <ul className="mt-3 space-y-2 text-base leading-7 text-gray-700">
                <li>ভুল ঠিকানা</li>
                <li>ভুল ফোন নম্বর</li>
                <li>অসম্পূর্ণ ডেলিভারি তথ্য</li>
              </ul>
              <p className="mt-3 text-base leading-7 text-gray-700">
                পুনরায় ডেলিভারির ক্ষেত্রে অতিরিক্ত চার্জ প্রযোজ্য হতে পারে।
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৯. ক্ষতিগ্রস্ত প্যাকেজ
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                যদি আপনার প্যাকেজ ক্ষতিগ্রস্ত বা খোলা অবস্থায় পৌঁছায়, তাহলে
                নিম্নলিখিত পদক্ষেপ নিন:
              </p>
              <ul className="mt-3 space-y-2 text-base leading-7 text-gray-700">
                <li>প্যাকেজের পরিষ্কার ছবি বা ভিডিও তুলুন</li>
                <li>দ্রুত Bongoboti সাপোর্টে যোগাযোগ করুন</li>
                <li>প্যাকেজ পাওয়ার ২৪ ঘণ্টার মধ্যে বিষয়টি জানান</li>
              </ul>
              <p className="mt-3 text-base leading-7 text-gray-700">
                আমাদের টিম বিষয়টি তদন্ত করে যথাযথ সমাধান প্রদান করবে।
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ১০. শিপিং নীতির আপডেট
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                Bongoboti যেকোনো সময় পূর্ব ঘোষণা ছাড়াই এই শিপিং নীতি পরিবর্তন বা
                আপডেট করার অধিকার সংরক্ষণ করে। যেকোনো পরিবর্তন এই পেজে প্রকাশের
                সাথে সাথে কার্যকর হবে।
              </p>
            </article>

            <article className="rounded-2xl border border-emerald-100 bg-emerald-50 p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-emerald-900 sm:text-2xl">
                ১১. যোগাযোগ
              </h2>
              <p className="mt-4 text-base leading-7 text-emerald-900">
                শিপিং বা ডেলিভারি সম্পর্কিত কোনো প্রশ্ন থাকলে যোগাযোগ করুন:
              </p>
              <ul className="mt-3 space-y-2 text-base leading-7 text-emerald-900">
                <ContactLines contact={contact} />
                <li>Website: https://bongoboti.com</li>
              </ul>
            </article>
          </div>
        </section>
      </div>
    </ShopLayout>
  );
};

export default ShippingAndDelivery;
