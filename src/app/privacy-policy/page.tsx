import TitleViewer from "@/Components/ReusableComponents/TitleViewer/TitleViewer";
import ShopLayout from "@/Layouts/ShopLayout";
import { Metadata } from "next";
import ContactLines from "@/Components/ReusableComponents/ContactLines/ContactLines";
import { getContactInfo } from "@/services/shopSettings";
import React from "react";
export const metadata: Metadata = {
  title: "Privacy Policy | Bongoboti Sarees",
  description:
    "Read Bongoboti's Privacy Policy to learn how we collect, use, and protect your personal information when you shop for authentic sarees in Bangladesh.",
  keywords: [
    "Privacy Policy",
    "Bongoboti privacy policy",
    "saree shop data protection",
    "Bongoboti terms",
    "saree online shopping privacy",
    "Bangladesh e-commerce privacy",
  ],
  openGraph: {
    title: "Privacy Policy | Bongoboti Sarees",
    description:
      "Read Bongoboti's Privacy Policy to learn how we collect, use, and protect your personal information when you shop for authentic sarees in Bangladesh.",
    url: "https://bongoboti.com/privacy-policy",
    siteName: "Bongoboti",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy | Bongoboti Sarees",
    description:
      "Read Bongoboti's Privacy Policy to learn how we collect, use, and protect your personal information when you shop for authentic sarees in Bangladesh.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot:
      "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  },
  alternates: {
    canonical: "https://bongoboti.com/privacy-policy",
  },
};
const PrivacyPolicy = async () => {
  // Email, WhatsApp and phone: admin → Shop Settings.
  const contact = await getContactInfo();
  return (
    <ShopLayout>
      <div className="pb-14">
        {/* <TitleViewer
          titleOne="Privacy Policy"
          titleTwo=""
          seeAllButton={false}
        /> */}
        <section className="container mx-auto mt-6 px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-sky-50 shadow-sm">
            <div className="p-6 sm:p-8">
              <h1 className="text-2xl font-bold leading-tight text-gray-900 sm:text-3xl">
                Privacy Policy (গোপনীয়তা নীতি)
              </h1>
              <p className="mt-2 text-sm text-gray-600 sm:text-base">
                Last Updated: ১ এপ্রিল, ২০২৬
              </p>
              <p className="mt-4 text-base leading-7 text-gray-700 sm:text-lg">
                Bongoboti-তে আপনাকে স্বাগতম। আপনার গোপনীয়তা আমাদের কাছে অত্যন্ত
                গুরুত্বপূর্ণ। এই Privacy Policy-তে ব্যাখ্যা করা হয়েছে যে আপনি
                যখন https://bongoboti.com ওয়েবসাইট ভিজিট করেন বা পণ্য ক্রয় করেন,
                তখন Bongoboti কীভাবে আপনার ব্যক্তিগত তথ্য সংগ্রহ, ব্যবহার,
                সুরক্ষিত এবং প্রকাশ করে। আমাদের ওয়েবসাইট ব্যবহার করার মাধ্যমে
                আপনি এই Privacy Policy-এর শর্তাবলী মেনে নিতে সম্মত হচ্ছেন।
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-6">
            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ১. আমরা কারা (Who We Are)
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                Bongoboti একটি অনলাইন প্ল্যাটফর্ম যা অথেন্টিক স্কিনকেয়ার ও
                কসমেটিক পণ্য আমদানি, বিতরণ এবং বিক্রি করে। আমাদের লক্ষ্য হলো
                গ্রাহকদের জন্য একটি নিরাপদ ও বিশ্বাসযোগ্য অনলাইন শপিং অভিজ্ঞতা
                প্রদান করা এবং তাদের ব্যক্তিগত তথ্য সুরক্ষিত রাখা।
              </p>
              <p className="mt-2 text-base leading-7 text-gray-700">
                Website: https://bongoboti.com
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ২. আমরা কী ধরনের তথ্য সংগ্রহ করি
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                আপনি যখন আমাদের ওয়েবসাইট ব্যবহার করেন বা অর্ডার করেন, তখন আমরা
                নিম্নলিখিত তথ্য সংগ্রহ করতে পারি।
              </p>
              <p className="mt-3 font-medium text-gray-900">
                ব্যক্তিগত তথ্য (Personal Information)
              </p>
              <p className="mt-2 text-base leading-7 text-gray-700">
                এর মধ্যে থাকতে পারে:
              </p>
              <ul className="mt-2 space-y-2 text-base leading-7 text-gray-700">
                <li>পূর্ণ নাম</li>
                <li>ইমেইল ঠিকানা</li>
                <li>ফোন নম্বর</li>
                <li>শিপিং ও বিলিং ঠিকানা</li>
                <li>
                  পেমেন্ট তথ্য (নিরাপদ পেমেন্ট গেটওয়ের মাধ্যমে প্রসেস করা হয়)
                </li>
                <li>অর্ডার ইতিহাস ও ক্রয় সংক্রান্ত তথ্য</li>
              </ul>
              <p className="mt-4 font-medium text-gray-900">
                অ-ব্যক্তিগত তথ্য (Non-Personal Information)
              </p>
              <p className="mt-2 text-base leading-7 text-gray-700">
                আমরা স্বয়ংক্রিয়ভাবে নিম্নলিখিত তথ্য সংগ্রহ করতে পারি:
              </p>
              <ul className="mt-2 space-y-2 text-base leading-7 text-gray-700">
                <li>IP Address</li>
                <li>ব্রাউজারের ধরন ও ভার্সন</li>
                <li>ডিভাইস তথ্য</li>
                <li>আমাদের ওয়েবসাইটে ভিজিট করা পেজ</li>
                <li>Cookies ও Analytics ডাটা</li>
              </ul>
              <p className="mt-3 text-base leading-7 text-gray-700">
                এই তথ্য আমাদের ওয়েবসাইটের পারফরম্যান্স ও ব্যবহারকারীর অভিজ্ঞতা
                উন্নত করতে সাহায্য করে।
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৩. আপনার তথ্য আমরা কীভাবে ব্যবহার করি
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                Bongoboti নিম্নলিখিত উদ্দেশ্যে আপনার তথ্য ব্যবহার করতে পারে:
              </p>
              <ul className="mt-3 space-y-2 text-base leading-7 text-gray-700">
                <li>আপনার অর্ডার প্রসেস ও ডেলিভারি করার জন্য</li>
                <li>অর্ডার আপডেট ও কনফার্মেশন পাঠানোর জন্য</li>
                <li>গ্রাহক সহায়তা প্রদান করার জন্য</li>
                <li>ওয়েবসাইটের কার্যকারিতা উন্নত করার জন্য</li>
                <li>
                  আপনার সম্মতির ভিত্তিতে প্রমোশনাল অফার ও আপডেট পাঠানোর জন্য
                </li>
                <li>
                  প্রতারণা প্রতিরোধ এবং ওয়েবসাইট নিরাপত্তা বজায় রাখার জন্য
                </li>
              </ul>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৪. Cookies ও Tracking Technology
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                Bongoboti ওয়েবসাইটের কার্যকারিতা উন্নত করতে Cookies এবং অনুরূপ
                প্রযুক্তি ব্যবহার করে। Cookies আমাদের সাহায্য করে:
              </p>
              <ul className="mt-3 space-y-2 text-base leading-7 text-gray-700">
                <li>ব্যবহারকারীর আচরণ বুঝতে</li>
                <li>ওয়েবসাইটের গতি ও নেভিগেশন উন্নত করতে</li>
                <li>ব্যক্তিগতকৃত কনটেন্ট ও অফার দেখাতে</li>
              </ul>
              <p className="mt-3 text-base leading-7 text-gray-700">
                আপনি চাইলে আপনার ব্রাউজারের সেটিংস থেকে Cookies বন্ধ করতে পারেন।
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৫. আপনার তথ্য কীভাবে সুরক্ষিত রাখা হয়
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                আমরা আপনার তথ্য সুরক্ষিত রাখতে যুক্তিসঙ্গত নিরাপত্তা ব্যবস্থা
                গ্রহণ করি, যেমন:
              </p>
              <ul className="mt-3 space-y-2 text-base leading-7 text-gray-700">
                <li>সিকিউর সার্ভার ও এনক্রিপ্টেড ডাটা ট্রান্সমিশন</li>
                <li>সংবেদনশীল তথ্যের সীমিত অ্যাক্সেস</li>
                <li>নিরাপদ তৃতীয়-পক্ষ পেমেন্ট গেটওয়ে</li>
              </ul>
              <p className="mt-3 text-base leading-7 text-gray-700">
                তবে ইন্টারনেটে কোনো সিস্টেমই ১০০% নিরাপত্তা নিশ্চিত করতে পারে
                না।
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৬. ব্যক্তিগত তথ্য শেয়ার করা
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                Bongoboti আপনার ব্যক্তিগত তথ্য বিক্রি বা ভাড়া দেয় না। তবে
                প্রয়োজন হলে নিম্নলিখিত বিশ্বস্ত তৃতীয় পক্ষের সাথে তথ্য শেয়ার করা
                হতে পারে:
              </p>
              <ul className="mt-3 space-y-2 text-base leading-7 text-gray-700">
                <li>পেমেন্ট প্রসেসর</li>
                <li>ডেলিভারি ও লজিস্টিক পার্টনার</li>
                <li>ওয়েবসাইট অ্যানালিটিক্স সেবা প্রদানকারী</li>
                <li>আইন অনুযায়ী প্রয়োজন হলে সংশ্লিষ্ট কর্তৃপক্ষ</li>
              </ul>
              <p className="mt-3 text-base leading-7 text-gray-700">
                এই সকল প্রতিষ্ঠান আপনার তথ্য গোপনীয় ও নিরাপদ রাখার জন্য বাধ্য।
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৭. তৃতীয়-পক্ষের ওয়েবসাইট লিংক
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                আমাদের ওয়েবসাইটে তৃতীয়-পক্ষের ওয়েবসাইটের লিংক থাকতে পারে।
                Bongoboti সেইসব ওয়েবসাইটের Privacy Policy বা কনটেন্টের জন্য দায়ী
                নয়। ব্যবহারকারীদের সেই ওয়েবসাইটের Privacy Policy পড়ার পরামর্শ
                দেওয়া হয়।
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৮. আপনার অধিকার ও পছন্দ
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                আপনার নিম্নলিখিত অধিকার রয়েছে:
              </p>
              <ul className="mt-3 space-y-2 text-base leading-7 text-gray-700">
                <li>আপনার ব্যক্তিগত তথ্য দেখার অনুরোধ করা</li>
                <li>ভুল তথ্য সংশোধনের অনুরোধ করা</li>
                <li>প্রয়োজন অনুযায়ী তথ্য মুছে ফেলার অনুরোধ করা</li>
                <li>মার্কেটিং মেসেজ থেকে অপ্ট-আউট করা</li>
              </ul>
              <p className="mt-3 text-base leading-7 text-gray-700">
                এই অধিকার ব্যবহার করতে আমাদের সাথে যোগাযোগ করুন।
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ৯. ডাটা সংরক্ষণ (Data Retention)
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                Bongoboti আপনার ব্যক্তিগত তথ্য শুধুমাত্র যতদিন প্রয়োজন ততদিন
                সংরক্ষণ করে, যেমন:
              </p>
              <ul className="mt-3 space-y-2 text-base leading-7 text-gray-700">
                <li>অর্ডার ও সেবা সম্পন্ন করার জন্য</li>
                <li>আইনি বাধ্যবাধকতা পূরণ করার জন্য</li>
                <li>বিরোধ নিষ্পত্তি ও চুক্তি কার্যকর করার জন্য</li>
              </ul>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ১০. শিশুদের গোপনীয়তা
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                Bongoboti ১৩ বছরের কম বয়সী ব্যক্তিদের কাছ থেকে ইচ্ছাকৃতভাবে
                ব্যক্তিগত তথ্য সংগ্রহ করে না। যদি এমন কোনো তথ্য পাওয়া যায়, তা
                দ্রুত মুছে ফেলা হবে।
              </p>
            </article>

            <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                ১১. Privacy Policy পরিবর্তন
              </h2>
              <p className="mt-4 text-base leading-7 text-gray-700">
                Bongoboti যেকোনো সময় এই Privacy Policy আপডেট বা পরিবর্তন করার
                অধিকার সংরক্ষণ করে। পরিবর্তন হলে এই পেজে নতুন Last Updated
                তারিখসহ প্রকাশ করা হবে। ওয়েবসাইট ব্যবহার চালিয়ে গেলে তা নতুন
                নীতির প্রতি সম্মতির নির্দেশ করে।
              </p>
            </article>

            <article className="rounded-2xl border border-blue-100 bg-blue-50 p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-blue-900 sm:text-2xl">
                ১২. যোগাযোগ
              </h2>
              <p className="mt-4 text-base leading-7 text-blue-900">
                এই Privacy Policy বা আপনার তথ্য ব্যবহারের বিষয়ে কোনো প্রশ্ন
                থাকলে যোগাযোগ করুন:
              </p>
              <ul className="mt-3 space-y-2 text-base leading-7 text-blue-900">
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

export default PrivacyPolicy;
