/**
 * Copy for the Refer & Earn page in English and Bangla.
 * Numbers and rules mirror the backend in Utils/ReferralWallet (5% / 5% / 1%,
 * redeem minimum from Shop Settings ("{n}" below), 1 point = ৳1, codes active after a delivered order,
 * points paid on delivery and removed on cancel/return) — change both together.
 */
export type Lang = "en" | "bn";

export const referContent = {
  en: {
    langLabel: "বাংলা",
    badge: "Bongoboti Rewards",
    heroTitle: "Share the love,",
    heroTitleAccent: "earn together.",
    heroSubtitle:
      "Give your friends 5% off their first order with your referral code — then earn 5% of every order they ever place as wallet points. For life. Plus, your own orders earn you points too. Points land in your wallet once each order is delivered.",
    heroPills: [
      { value: "5%", label: "off for your friend" },
      { value: "5%", label: "of all their orders, for life" },
      { value: "1%", label: "on every order you place" },
      { value: "1 pt = ৳1", label: "spend at checkout" },
    ],

    yourCode: "Your referral code",
    copy: "Copy",
    copied: "Copied!",
    share: "Share",
    shareWhatsapp: "Share on WhatsApp",
    walletBalance: "Wallet balance",
    points: "points",
    viewWallet: "View wallet & history",
    toRedeem: (n: number) => `${n} more points to start redeeming`,
    canRedeem: "You can redeem your points at checkout!",
    shareText: (code: string) =>
      `Use my Bongoboti referral code ${code} and get 5% off your first order of authentic sarees! https://bongoboti.com`,
    codeLockedBadge: "Not active yet",
    codeLockedTitle: "Your code unlocks after your first delivery",
    codeLockedText:
      "Referral codes work only for customers who have received at least one Bongoboti order. Place an order — as soon as it's delivered, your code goes live and you can start sharing.",
    shopFirst: "Shop now",
    pendingPoints: (n: number) =>
      `+${n} points pending — added when the orders are delivered`,
    guestTitle: "Get your own referral code",
    guestText:
      "Every Bongoboti account comes with a unique 6-character code (letters & numbers). Log in or create a free account to see yours.",
    login: "Log in",
    signup: "Create account",

    howTitle: "How referral works",
    howSubtitle:
      "Four simple steps — your friend saves once, you earn forever.",
    howSteps: [
      {
        title: "Get your code",
        text: "Every customer gets a unique 6-character code, like GLW7K2. It becomes active once you've received your first order. Find it in Dashboard → Wallet & Referrals.",
      },
      {
        title: "Share with friends",
        text: "Send it on WhatsApp, Messenger or anywhere. Anyone who hasn't used a referral code before can use yours.",
      },
      {
        title: "Friend saves 5%",
        text: "They enter your code at checkout on their first order and instantly get 5% off.",
      },
      {
        title: "You earn 5% — for life",
        text: "When their order is delivered you get 5% of it as points — and of every order they place after it too. They never need the code again.",
      },
    ],

    earnTitle: "Ways to earn points",
    earnSubtitle: "Two ways to grow your wallet — they add up fast.",
    earnCards: [
      {
        tag: "Refer a friend",
        value: "5%",
        title: "of every order, for life",
        text: "Once a friend joins with your code, you earn 5% of every order they place — the first one and all the ones after. Points are added when each order is delivered.",
        exampleLabel: "Example",
        example:
          "First order ৳2,000 → they save ৳100, you earn 100 points. Next month they order ৳1,500 → you earn 75 more.",
      },
      {
        tag: "Shop for yourself",
        value: "1%",
        title: "of every order you place",
        text: "Every order you place earns you 1% of your cart value — automatically, no code needed. Added to your wallet once the order is delivered.",
        exampleLabel: "Example",
        example: "You order ৳1,000 → you earn 10 points.",
      },
    ],
    earnNote:
      "Points are calculated on the product total after discounts (delivery charge not included) and rounded down to whole points.",

    lifecycleTitle: "When points are added — and removed",
    lifecycleSubtitle:
      "Points follow the order. Here's exactly what happens to them, for you and for your friend.",
    lifecycle: [
      {
        tone: "neutral",
        title: "Order placed",
        text: "The 5% referral points and the 1% purchase points are worked out and shown as pending in the wallet. They can't be spent yet.",
      },
      {
        tone: "good",
        title: "Order delivered",
        text: "The pending points are added to both wallets — the buyer's 1% and the referrer's 5%.",
      },
      {
        tone: "bad",
        title: "Cancelled or returned",
        text: "The order's points are removed from both wallets (or, if still pending, never added). Points redeemed on that order come back to the buyer.",
      },
    ],
    eligibilityTitle: "Who can refer?",
    eligibilityText:
      "Only customers who have received at least one Bongoboti order. Until your first order is delivered, your code shows as not active and nobody can use it.",

    redeemTitle: "How to redeem points",
    redeemSubtitle: "1 point = ৳1. Use them on your next purchase.",
    redeemSteps: [
      {
        title: "Collect {n} points",
        text: "Once your wallet has {n} points or more, redeeming unlocks.",
      },
      {
        title: "Log in & go to checkout",
        text: "Points belong to your account, so you need to be logged in.",
      },
      {
        title: "Tick “Use points”",
        text: "In the order summary, tick the box — the points come off your total instantly.",
      },
      {
        title: "Place your order",
        text: "That's it! Points cover the product price; the delivery charge is paid as usual.",
      },
    ],
    progressTitle: "Your road to redeeming",
    progressMarks: ["0", "{half}", "{n} — unlock!"],

    rulesTitle: "Good to know",
    rules: [
      "Your referral code works only after you've received at least one Bongoboti order (a delivered order). Until then nobody can use it.",
      "A customer can use a referral code only once — on their first referred order, which gets the 5% discount.",
      "After that, the referrer earns 5% on all of that customer's orders, for life.",
      "Earned points (5% referral and 1% purchase) are pending while the order is on its way, and are added to the wallets only when it is delivered.",
      "If an order is cancelled or returned, its points are removed from both wallets — the buyer's and the referrer's.",
      "Points you redeemed on a cancelled or returned order are returned to your wallet.",
      "If a referred order is cancelled, your friend can use a referral code again.",
      "You can't use your own referral code.",
      "A referral code can't be combined with a coupon on the same order.",
      "A referral discount and your points can be used together.",
      "Points have no cash value outside Bongoboti and can't be transferred.",
      "Bongoboti may adjust points in case of misuse or fraud.",
    ],

    faqTitle: "Frequently asked questions",
    faqs: [
      {
        q: "Where do I find my referral code?",
        a: "Log in and open Dashboard → Wallet & Referrals. Your 6-character code (letters and numbers) is at the top, with copy and share buttons.",
      },
      {
        q: "Do I earn on my friend's later orders too?",
        a: "Yes! Once a friend joins with your code, you earn 5% of every order they place — for life. They don't need to enter your code again; only their first order gets the 5% discount.",
      },
      {
        q: "Who can share a referral code?",
        a: "Any customer who has received at least one Bongoboti order. Your code unlocks automatically as soon as your first order is delivered.",
      },
      {
        q: "Why does my code say it isn't active yet?",
        a: "You haven't received an order yet. Place an order — once it's marked delivered, your code becomes active and your friends can use it.",
      },
      {
        q: "When do I get my referral and purchase points?",
        a: "When the order is delivered. Until then the points show as pending. This applies to both the 5% you earn from your friend's order and the 1% they earn themselves.",
      },
      {
        q: "What happens if an order is cancelled or returned?",
        a: "Its points are removed from both wallets — yours and your friend's. If the points were still pending, they're simply never added. Any points used to pay for that order go back to the wallet.",
      },
      {
        q: "Does my friend need an account?",
        a: "No. Your friend can use your code even with guest checkout — they just can't have used a referral code before.",
      },
      {
        q: "Is there a limit to how many friends I can refer?",
        a: "No limit! Every friend who joins with your code earns you 5% on all of their orders.",
      },
      {
        q: "Can I use only some of my points?",
        a: "When you tick “Use points”, we apply as many as your order can take — up to the product total. Any extra stays in your wallet.",
      },
      {
        q: "Where can I see my points history?",
        a: "Dashboard → Wallet & Referrals shows every point you earned or spent, with the order number and date.",
      },
    ],

    ctaTitle: "Start sharing today",
    ctaText:
      "Your friends get 5% off. You earn 5% on every order they place — for life.",
    ctaButtonLoggedIn: "Go to my wallet",
    ctaButtonGuest: "Get my referral code",
    ctaShop: "Shop now",
  },

  bn: {
    langLabel: "English",
    badge: "Bongoboti রিওয়ার্ডস",
    heroTitle: "বন্ধুদের সাথে গ্লো শেয়ার করুন,",
    heroTitleAccent: "একসাথে আয় করুন।",
    heroSubtitle:
      "আপনার রেফারেল কোড দিয়ে বন্ধুরা প্রথম অর্ডারে পাবে ৫% ছাড় — আর আপনি পাবেন তাদের প্রতিটি অর্ডারের ৫% ওয়ালেট পয়েন্ট হিসেবে, আজীবন। এছাড়া নিজের প্রতিটি অর্ডারেও পাবেন পয়েন্ট। অর্ডার ডেলিভারি হলেই পয়েন্ট ওয়ালেটে যোগ হয়।",
    heroPills: [
      { value: "৫%", label: "বন্ধুর জন্য ছাড়" },
      { value: "৫%", label: "তাদের সব অর্ডারে, আজীবন" },
      { value: "১%", label: "আপনার প্রতিটি অর্ডারে" },
      { value: "১ পয়েন্ট = ৳১", label: "চেকআউটে ব্যবহার করুন" },
    ],

    yourCode: "আপনার রেফারেল কোড",
    copy: "কপি",
    copied: "কপি হয়েছে!",
    share: "শেয়ার",
    shareWhatsapp: "WhatsApp-এ শেয়ার করুন",
    walletBalance: "ওয়ালেট ব্যালেন্স",
    points: "পয়েন্ট",
    viewWallet: "ওয়ালেট ও হিস্ট্রি দেখুন",
    toRedeem: (n: number) =>
      `রিডিম শুরু করতে আরও ${n.toLocaleString("bn-BD")} পয়েন্ট প্রয়োজন`,
    canRedeem: "আপনি চেকআউটে পয়েন্ট রিডিম করতে পারবেন!",
    shareText: (code: string) =>
      `আমার Bongoboti রেফারেল কোড ${code} ব্যবহার করুন আর প্রথম অর্ডারে পান ৫% ছাড়! অরিজিনাল কোরিয়ান স্কিনকেয়ার: https://bongoboti.com`,
    codeLockedBadge: "এখনো চালু হয়নি",
    codeLockedTitle: "প্রথম ডেলিভারির পর আপনার কোড চালু হবে",
    codeLockedText:
      "যাদের অন্তত একটি Bongoboti অর্ডার ডেলিভারি হয়েছে, শুধু তাদের রেফারেল কোডই কাজ করে। একটি অর্ডার করুন — ডেলিভারি হলেই আপনার কোড চালু হবে এবং শেয়ার করতে পারবেন।",
    shopFirst: "কেনাকাটা করুন",
    pendingPoints: (n: number) =>
      `+${n.toLocaleString("bn-BD")} পয়েন্ট পেন্ডিং — অর্ডার ডেলিভারি হলে যোগ হবে`,
    guestTitle: "আপনার নিজের রেফারেল কোড নিন",
    guestText:
      "প্রতিটি Bongoboti অ্যাকাউন্টের সাথে থাকে একটি ইউনিক ৬-অক্ষরের কোড (অক্ষর ও সংখ্যা)। আপনার কোড দেখতে লগইন করুন অথবা ফ্রি অ্যাকাউন্ট খুলুন।",
    login: "লগইন",
    signup: "অ্যাকাউন্ট খুলুন",

    howTitle: "রেফারেল যেভাবে কাজ করে",
    howSubtitle: "মাত্র চারটি ধাপ — বন্ধুর একবার সাশ্রয়, আপনার আজীবন আয়।",
    howSteps: [
      {
        title: "আপনার কোড নিন",
        text: "প্রত্যেক কাস্টমার পান একটি ইউনিক ৬-অক্ষরের কোড, যেমন GLW7K2। আপনার প্রথম অর্ডার ডেলিভারি হলেই কোডটি চালু হয়। পাবেন Dashboard → Wallet & Referrals-এ।",
      },
      {
        title: "বন্ধুদের সাথে শেয়ার করুন",
        text: "WhatsApp, Messenger বা যেকোনো জায়গায় পাঠান। যিনি আগে কখনো রেফারেল কোড ব্যবহার করেননি, তিনিই আপনার কোড ব্যবহার করতে পারবেন।",
      },
      {
        title: "বন্ধু পাবে ৫% ছাড়",
        text: "প্রথম অর্ডারের চেকআউটে আপনার কোড দিলেই সাথে সাথে ৫% ছাড়।",
      },
      {
        title: "আপনি পাবেন ৫% — আজীবন",
        text: "তাদের অর্ডার ডেলিভারি হলে সেই অর্ডারের ৫% পয়েন্ট পাবেন — এবং এরপর তাদের প্রতিটি অর্ডারেও। তাদের আর কখনো কোড দিতে হবে না।",
      },
    ],

    earnTitle: "পয়েন্ট আয়ের উপায়",
    earnSubtitle: "ওয়ালেট বাড়ানোর দুটি উপায় — দ্রুতই জমে যায়।",
    earnCards: [
      {
        tag: "বন্ধুকে রেফার করুন",
        value: "৫%",
        title: "প্রতিটি অর্ডারে, আজীবন",
        text: "কোনো বন্ধু আপনার কোড দিয়ে যুক্ত হলে তাদের প্রতিটি অর্ডারের ৫% পয়েন্ট পাবেন — প্রথমটিসহ পরের সবগুলোতেও। প্রতিটি অর্ডার ডেলিভারি হলে পয়েন্ট যোগ হয়।",
        exampleLabel: "উদাহরণ",
        example:
          "প্রথম অর্ডার ৳২,০০০ → সে বাঁচাবে ৳১০০, আপনি পাবেন ১০০ পয়েন্ট। পরের মাসে ৳১,৫০০ অর্ডার → আপনি পাবেন আরও ৭৫ পয়েন্ট।",
      },
      {
        tag: "নিজের জন্য কেনাকাটা",
        value: "১%",
        title: "আপনার প্রতিটি অর্ডারের",
        text: "আপনার প্রতিটি অর্ডারে কার্ট ভ্যালুর ১% পয়েন্ট পাবেন — স্বয়ংক্রিয়ভাবে, কোনো কোড লাগবে না। অর্ডার ডেলিভারি হলে ওয়ালেটে যোগ হয়।",
        exampleLabel: "উদাহরণ",
        example: "আপনি ৳১,০০০ অর্ডার করলে → পাবেন ১০ পয়েন্ট।",
      },
    ],
    earnNote:
      "পয়েন্ট হিসাব হয় ছাড়ের পরের প্রোডাক্ট মূল্যের উপর (ডেলিভারি চার্জ বাদে) এবং পূর্ণসংখ্যায় নিচের দিকে রাউন্ড করা হয়।",

    lifecycleTitle: "পয়েন্ট কখন যোগ হয় — আর কখন কাটা হয়",
    lifecycleSubtitle:
      "পয়েন্ট অর্ডারের সাথে চলে। আপনার ও আপনার বন্ধুর পয়েন্টের ঠিক কী হয়, তা এখানে।",
    lifecycle: [
      {
        tone: "neutral",
        title: "অর্ডার প্লেস হলে",
        text: "৫% রেফারেল পয়েন্ট ও ১% পারচেজ পয়েন্ট হিসাব করে ওয়ালেটে পেন্ডিং হিসেবে দেখানো হয়। এখনো খরচ করা যায় না।",
      },
      {
        tone: "good",
        title: "অর্ডার ডেলিভারি হলে",
        text: "পেন্ডিং পয়েন্ট দুজনের ওয়ালেটেই যোগ হয় — ক্রেতার ১% আর রেফারকারীর ৫%।",
      },
      {
        tone: "bad",
        title: "ক্যান্সেল বা রিটার্ন হলে",
        text: "সেই অর্ডারের পয়েন্ট দুজনের ওয়ালেট থেকেই কেটে নেওয়া হয় (পেন্ডিং থাকলে আর যোগই হয় না)। ওই অর্ডারে রিডিম করা পয়েন্ট ক্রেতার ওয়ালেটে ফেরত যায়।",
      },
    ],
    eligibilityTitle: "কারা রেফার করতে পারবেন?",
    eligibilityText:
      "শুধু যাদের অন্তত একটি Bongoboti অর্ডার ডেলিভারি হয়েছে। প্রথম অর্ডার ডেলিভারি না হওয়া পর্যন্ত আপনার কোড চালু থাকে না এবং কেউ ব্যবহার করতে পারে না।",

    redeemTitle: "পয়েন্ট যেভাবে রিডিম করবেন",
    redeemSubtitle: "১ পয়েন্ট = ৳১। পরের কেনাকাটায় ব্যবহার করুন।",
    redeemSteps: [
      {
        title: "{n} পয়েন্ট জমান",
        text: "ওয়ালেটে {n} বা তার বেশি পয়েন্ট হলেই রিডিম চালু হবে।",
      },
      {
        title: "লগইন করে চেকআউটে যান",
        text: "পয়েন্ট আপনার অ্যাকাউন্টের, তাই লগইন থাকা জরুরি।",
      },
      {
        title: "“Use points” টিক দিন",
        text: "অর্ডার সামারিতে বক্সে টিক দিন — সাথে সাথে মোট থেকে পয়েন্ট বাদ যাবে।",
      },
      {
        title: "অর্ডার কনফার্ম করুন",
        text: "ব্যস! পয়েন্ট দিয়ে প্রোডাক্টের দাম কাভার হয়; ডেলিভারি চার্জ সাধারণভাবে দিতে হবে।",
      },
    ],
    progressTitle: "রিডিম করার পথে",
    progressMarks: ["০", "{half}", "{n} — আনলক!"],

    rulesTitle: "যা জেনে রাখা ভালো",
    rules: [
      "অন্তত একটি Bongoboti অর্ডার ডেলিভারি হওয়ার পরেই আপনার রেফারেল কোড কাজ করবে। তার আগে কেউ কোডটি ব্যবহার করতে পারবে না।",
      "একজন কাস্টমার রেফারেল কোড শুধুমাত্র একবার ব্যবহার করতে পারবেন — প্রথম রেফার্ড অর্ডারে, যেখানে ৫% ছাড় পাবেন।",
      "এরপর থেকে রেফারকারী সেই কাস্টমারের সব অর্ডারে আজীবন ৫% পয়েন্ট পাবেন।",
      "অর্জিত পয়েন্ট (৫% রেফারেল ও ১% পারচেজ) অর্ডার পথে থাকা অবস্থায় পেন্ডিং থাকে, আর ডেলিভারি হলেই ওয়ালেটে যোগ হয়।",
      "অর্ডার ক্যান্সেল বা রিটার্ন হলে সেই অর্ডারের পয়েন্ট দুজনের ওয়ালেট থেকেই কেটে নেওয়া হয় — ক্রেতা ও রেফারকারী।",
      "ক্যান্সেল বা রিটার্ন হওয়া অর্ডারে রিডিম করা পয়েন্ট আপনার ওয়ালেটে ফেরত যাবে।",
      "রেফার করা অর্ডার ক্যান্সেল হলে আপনার বন্ধু আবার রেফারেল কোড ব্যবহার করতে পারবেন।",
      "নিজের রেফারেল কোড নিজে ব্যবহার করা যাবে না।",
      "একই অর্ডারে রেফারেল কোড ও কুপন একসাথে ব্যবহার করা যাবে না।",
      "রেফারেল ছাড় এবং আপনার পয়েন্ট একসাথে ব্যবহার করা যাবে।",
      "পয়েন্ট Bongoboti-র বাইরে নগদ হিসেবে ব্যবহারযোগ্য নয় এবং ট্রান্সফার করা যায় না।",
      "অপব্যবহার বা প্রতারণার ক্ষেত্রে Bongoboti পয়েন্ট সমন্বয় করতে পারে।",
    ],

    faqTitle: "সাধারণ জিজ্ঞাসা",
    faqs: [
      {
        q: "আমার রেফারেল কোড কোথায় পাব?",
        a: "লগইন করে Dashboard → Wallet & Referrals খুলুন। উপরেই আপনার ৬-অক্ষরের কোড (অক্ষর ও সংখ্যা), কপি ও শেয়ার বাটনসহ।",
      },
      {
        q: "বন্ধুর পরের অর্ডারগুলোতেও কি পয়েন্ট পাব?",
        a: "হ্যাঁ! কোনো বন্ধু আপনার কোড দিয়ে যুক্ত হলে তাদের প্রতিটি অর্ডারের ৫% পয়েন্ট আজীবন পাবেন। তাদের আবার কোড দিতে হবে না; শুধু প্রথম অর্ডারে ৫% ছাড় পাবেন।",
      },
      {
        q: "কারা রেফারেল কোড শেয়ার করতে পারবেন?",
        a: "যাদের অন্তত একটি Bongoboti অর্ডার ডেলিভারি হয়েছে। প্রথম অর্ডার ডেলিভারি হলেই আপনার কোড স্বয়ংক্রিয়ভাবে চালু হয়ে যাবে।",
      },
      {
        q: "আমার কোড কেন “এখনো চালু হয়নি” দেখাচ্ছে?",
        a: "আপনার এখনো কোনো অর্ডার ডেলিভারি হয়নি। একটি অর্ডার করুন — ডেলিভারি হিসেবে মার্ক হলেই কোড চালু হবে এবং বন্ধুরা ব্যবহার করতে পারবে।",
      },
      {
        q: "রেফারেল ও পারচেজ পয়েন্ট কখন পাব?",
        a: "অর্ডার ডেলিভারি হলে। তার আগ পর্যন্ত পয়েন্ট পেন্ডিং দেখাবে। বন্ধুর অর্ডার থেকে আপনার ৫% এবং বন্ধুর নিজের ১% — দুটোর ক্ষেত্রেই একই নিয়ম।",
      },
      {
        q: "অর্ডার ক্যান্সেল বা রিটার্ন হলে কী হবে?",
        a: "সেই অর্ডারের পয়েন্ট দুজনের ওয়ালেট থেকেই কেটে নেওয়া হবে — আপনার ও আপনার বন্ধুর। পয়েন্ট পেন্ডিং থাকলে আর যোগই হবে না। ওই অর্ডারে পয়েন্ট দিয়ে পেমেন্ট করা থাকলে তা ওয়ালেটে ফেরত যাবে।",
      },
      {
        q: "বন্ধুর কি অ্যাকাউন্ট থাকতে হবে?",
        a: "না। অ্যাকাউন্ট ছাড়াই (গেস্ট চেকআউটে) আপনার কোড ব্যবহার করা যাবে — শুধু আগে কোনো রেফারেল কোড ব্যবহার না করে থাকতে হবে।",
      },
      {
        q: "কতজন বন্ধুকে রেফার করা যাবে?",
        a: "কোনো সীমা নেই! আপনার কোডে যুক্ত প্রতিটি বন্ধুর সব অর্ডারেই আপনি পাবেন ৫%।",
      },
      {
        q: "কিছু পয়েন্ট ব্যবহার করে বাকিটা রাখা যাবে?",
        a: "“Use points” টিক দিলে অর্ডারে যতটুকু প্রয়োজন (প্রোডাক্ট মূল্য পর্যন্ত) ততটুকু পয়েন্টই ব্যবহার হবে। বাকি পয়েন্ট ওয়ালেটে থেকে যাবে।",
      },
      {
        q: "পয়েন্টের হিস্ট্রি কোথায় দেখব?",
        a: "Dashboard → Wallet & Referrals-এ অর্ডার নম্বর ও তারিখসহ প্রতিটি অর্জিত ও খরচ করা পয়েন্টের হিসাব আছে।",
      },
    ],

    ctaTitle: "আজই গ্লো শেয়ার করা শুরু করুন",
    ctaText:
      "বন্ধুরা পাবে ৫% ছাড়। আর আপনি পাবেন তাদের প্রতিটি অর্ডারে ৫% — আজীবন।",
    ctaButtonLoggedIn: "আমার ওয়ালেটে যান",
    ctaButtonGuest: "আমার রেফারেল কোড নিন",
    ctaShop: "কেনাকাটা করুন",
  },
} as const;

export type ReferContent = (typeof referContent)[Lang];
