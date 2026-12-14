"use client";

import { useOfferPrice } from "@/hooks/useActiveOffers";
import OfferPrice from "@/Components/ReusableComponents/OfferPrice/OfferPrice";
import { FlatOfferCountdownChip } from "@/Components/ReusableComponents/OfferPrice/OfferCountdown";
import { discountPercentage } from "@/Components/utils/PriceCalculator";
import Link from "next/link";
import {
  BadgeCheck,
  CreditCard,
  Globe,
  Hash,
  Heart,
  Link2,
  Minus,
  Package,
  PackageCheck,
  Plus,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Store,
  Tag,
  Truck,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { BsTiktok } from "react-icons/bs";
import { FaFacebook, FaInstagram, FaTwitter } from "react-icons/fa";

/* ─── Shared primitives ─────────────────────────────────────────────────── */

export const StarRating = ({ rating }: { rating: number }) => {
  const rounded = Math.round(rating || 0);
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i < rounded
              ? "fill-amber-400 text-amber-400"
              : "fill-gray-100 text-gray-200"
          }`}
        />
      ))}
    </div>
  );
};

export const QuantityPicker = ({
  quantity,
  onDecrease,
  onIncrease,
  size = "md",
}: {
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  size?: "sm" | "md";
}) => {
  const btn =
    size === "sm"
      ? "flex h-9 w-9 items-center justify-center"
      : "flex h-11 w-11 items-center justify-center";
  const text =
    size === "sm" ? "min-w-[2rem] text-sm" : "min-w-[2.5rem] text-base";

  return (
    <div className="inline-flex items-center rounded-full border border-[#8a1538]/25 bg-white/80 p-1 shadow-sm backdrop-blur-sm">
      <button
        type="button"
        onClick={onDecrease}
        aria-label="Decrease quantity"
        className={`${btn} rounded-full text-gray-600 transition-all hover:scale-105 hover:bg-[#fcf5f7] active:scale-95`}
      >
        <Minus className="h-4 w-4" />
      </button>
      <span
        className={`${text} text-center font-semibold tabular-nums text-gray-900`}
      >
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrease}
        aria-label="Increase quantity"
        className={`${btn} rounded-full text-gray-600 transition-all hover:scale-105 hover:bg-[#fcf5f7] active:scale-95`}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
};

export const PriceBlock = ({
  discountPrice: productDiscountPrice,
  price,
  layout = "desktop",
}: {
  discountPrice: number;
  price: number;
  layout?: "desktop" | "mobile" | "compact";
}) => {
  // Shown with the flat offer applied, the price the customer will pay.
  const { finalPrice: discountPrice, unitOff } =
    useOfferPrice(productDiscountPrice);
  const savePercent = discountPercentage(price, discountPrice);
  const hasDiscount = price !== discountPrice && savePercent > 0;

  if (layout === "compact") {
    return (
      <div className="min-w-0">
        <p className="text-lg font-bold tabular-nums text-[#8a1538]">
          ৳{discountPrice}
        </p>
        {hasDiscount && (
          <p className="text-xs text-gray-400 line-through">৳{price}</p>
        )}
      </div>
    );
  }

  // With a flat offer: final, sale and regular price, plus the saving.
  if (unitOff) {
    return (
      <OfferPrice
        price={price}
        discountPrice={productDiscountPrice}
        variant="detail"
        className="text-3xl font-bold tabular-nums tracking-tight text-gray-900 md:text-4xl lg:text-5xl"
      />
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3 space-y-2">
        <div className="flex flex-wrap items-end gap-3">
          <span className="text-3xl font-bold tabular-nums tracking-tight text-gray-900 md:text-4xl lg:text-5xl">
            ৳{discountPrice}
          </span>
          {hasDiscount && (
            <span className="pb-1 text-base text-gray-400 line-through md:text-lg">
              ৳{price}
            </span>
          )}
        </div>
        {hasDiscount && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100">
            <Tag className="h-3.5 w-3.5" />
            {/* Save {savePercent}% */}
            Save {price - discountPrice} ৳
          </span>
        )}
      </div>
      {/* Tells shoppers when an upcoming flat offer starts. */}
      <FlatOfferCountdownChip />
    </div>
  );
};

export const ProductBadges = ({
  isTopSelling,
  isFeatured,
  isOnSale,
  isAvailable,
}: {
  isTopSelling?: boolean;
  isFeatured?: boolean;
  isOnSale?: boolean;
  isAvailable?: boolean;
}) => {
  const badges = [
    isTopSelling && {
      label: "Bestseller",
      icon: Sparkles,
      className: "bg-amber-50 text-amber-800 ring-amber-100",
    },
    isFeatured && {
      label: "Trending",
      icon: BadgeCheck,
      className: "bg-violet-50 text-violet-800 ring-violet-100",
    },
    isOnSale && {
      label: "On Sale",
      icon: Tag,
      className: "bg-rose-50 text-rose-700 ring-rose-100",
    },
    {
      label: "100% Authentic",
      icon: ShieldCheck,
      className: "bg-[#fcf5f7] text-[#7d0e2a] ring-[#8a1538]/15",
    },
    !isAvailable && {
      label: "Limited Stock",
      icon: Package,
      className: "bg-orange-50 text-orange-700 ring-orange-100",
    },
  ].filter(Boolean) as { label: string; icon: LucideIcon; className: string }[];

  return (
    <div className="flex flex-nowrap gap-2 overflow-x-auto py-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {badges.map(({ label, icon: Icon, className }) => (
        <span
          key={label}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wide ring-1 ${className}`}
        >
          <Icon className="h-3.5 w-3.5" />
          {label}
        </span>
      ))}
    </div>
  );
};

type SpecItem = {
  label: string;
  value: string;
  href?: string;
  highlight?: boolean;
  icon: LucideIcon;
};

export const ProductSpecList = ({
  specs,
  isAvailable,
}: {
  specs: SpecItem[];
  isAvailable: boolean;
}) => (
  <div className="rounded-xl border border-gray-100 bg-white/60 p-3 shadow-sm">
    <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
      Product Information
    </h3>
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {specs.map((spec) => {
        const Icon = spec.icon;
        return (
          <div
            key={spec.label}
            className="min-w-0 rounded-lg border border-gray-100/80 bg-[#fcf5f7]/30 px-2.5 py-2 transition-colors hover:bg-[#fcf5f7]/60"
          >
            <dt className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-gray-400">
              <Icon className="h-3 w-3 shrink-0 text-[#8a1538]/70" />
              <span className="truncate">{spec.label}</span>
            </dt>
            <dd className="mt-1 truncate text-xs font-semibold text-gray-900">
              {spec.highlight ? (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                    isAvailable
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-red-50 text-red-600"
                  }`}
                >
                  <span
                    className={`h-1 w-1 rounded-full ${
                      isAvailable ? "bg-emerald-500" : "bg-red-500"
                    }`}
                  />
                  {spec.value}
                </span>
              ) : spec.href ? (
                <Link
                  href={spec.href}
                  className="text-[#8a1538] transition-colors hover:text-[#7d0e2a] hover:underline"
                >
                  {spec.value}
                </Link>
              ) : (
                spec.value
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  </div>
);

export const TrustBadgeRow = () => {
  const items = [
    { icon: ShieldCheck, label: "100% Authentic Saree" },
    { icon: Truck, label: "Fast Delivery" },
    { icon: CreditCard, label: "Secure Payment" },
    { icon: PackageCheck, label: "Returns on Defects" },
  ];

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {items.map(({ icon: Icon, label }) => (
        <div
          key={label}
          className="flex items-center gap-2.5 rounded-xl border border-gray-100 bg-white/60 px-3 py-2.5 shadow-sm backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
        >
          <Icon className="h-4 w-4 shrink-0 text-[#8a1538]" />
          <span className="text-[11px] font-medium leading-tight text-gray-600">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
};

export const WhyShopCards = () => {
  const cards = [
    {
      icon: ShieldCheck,
      title: "100% Authentic Products",
      desc: "Checked for genuine weave and fabric",
    },
    {
      icon: CreditCard,
      title: "Secure Payments",
      desc: "Safe & encrypted checkout",
    },
    {
      icon: Store,
      title: "Customer Support",
      desc: "We're here to help anytime",
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {cards.map(({ icon: Icon, title, desc }) => (
        <div
          key={title}
          className="group rounded-2xl border border-gray-100 bg-gradient-to-br from-white to-[#fcf5f7]/50 p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
        >
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#8a1538]/10 text-[#8a1538] transition-colors group-hover:bg-[#8a1538] group-hover:text-white">
            <Icon className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-gray-900">{title}</p>
          <p className="mt-1 text-xs text-gray-500">{desc}</p>
        </div>
      ))}
    </div>
  );
};

export const MicroConversionRow = ({ rating }: { rating: number }) => {
  const items = [
    { emoji: "🔥", text: "18 people viewed today" },
    { emoji: "🚚", text: "Ships within 24 hours" },
    { emoji: "💯", text: "Genuine Handloom" },
    { emoji: "⭐", text: `${rating?.toFixed(1) || "4.9"} Customer Rating` },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {items.map(({ emoji, text }) => (
        <span
          key={text}
          className="inline-flex items-center gap-1.5 rounded-full bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-600 ring-1 ring-gray-100"
        >
          <span>{emoji}</span>
          {text}
        </span>
      ))}
    </div>
  );
};

export const ActionButtons = ({
  onAddToCart,
  onBuyNow,
  onWishlist,
  isAvailable,
  isInWishlist,
  layout = "desktop",
}: {
  onAddToCart: () => void;
  onBuyNow: () => void;
  onWishlist: () => void;
  isAvailable: boolean;
  isInWishlist: boolean;
  layout?: "desktop" | "mobile" | "sticky";
}) => {
  const cartBtn =
    "flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#8a1538] to-[#861733] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#8a1538]/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100";
  const buyBtn =
    "flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-[#8a1538] bg-white px-5 py-3.5 text-sm font-semibold text-[#8a1538] shadow-sm transition-all duration-300 hover:scale-[1.02] hover:bg-[#fcf5f7] hover:shadow-lg active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100";
  const wishBtn = `inline-flex items-center justify-center gap-2 rounded-2xl border border-gray-200 bg-white px-4 py-3.5 text-sm font-medium shadow-sm transition-all duration-300 hover:scale-105 hover:shadow-md active:scale-95 ${isInWishlist ? "border-rose-200 text-rose-500" : "text-gray-600"}`;

  if (layout === "sticky") {
    return (
      <div className="flex w-full items-center gap-2">
        <button
          type="button"
          onClick={onAddToCart}
          disabled={!isAvailable}
          className={`${cartBtn} min-h-11 flex-1 py-3 text-sm`}
          aria-label="Add to cart"
        >
          <ShoppingCart className="h-4 w-4 shrink-0" />
          Add to Cart
        </button>
        <button
          type="button"
          onClick={onBuyNow}
          disabled={!isAvailable}
          className={`${buyBtn} min-h-11 flex-1 py-3 text-sm`}
          aria-label="Buy now"
        >
          <Zap className="h-4 w-4 shrink-0" />
          Buy Now
        </button>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col gap-3 ${layout === "mobile" ? "" : "sm:flex-row sm:items-center"}`}
    >
      <div
        className={`flex gap-3 ${layout === "mobile" ? "w-full" : "flex-1"}`}
      >
        <button
          type="button"
          onClick={onAddToCart}
          disabled={!isAvailable}
          className={cartBtn}
          aria-label="Add to cart"
        >
          <ShoppingCart className="h-4 w-4" />
          Add to Cart
        </button>
        <button
          type="button"
          onClick={onBuyNow}
          disabled={!isAvailable}
          className={buyBtn}
          aria-label="Buy now"
        >
          <Zap className="h-4 w-4" />
          Buy Now
        </button>
      </div>
      <button
        type="button"
        onClick={onWishlist}
        className={wishBtn}
        aria-label="Add to wishlist"
      >
        <Heart
          className={`h-4 w-4 transition-transform ${isInWishlist ? "scale-110 fill-rose-500" : ""}`}
        />
        {layout === "desktop" ? "Save" : "Wishlist"}
      </button>
    </div>
  );
};

export const ShareButtons = ({
  onFacebook,
  onTwitter,
  onInstagram,
  onTiktok,
  onCopyLink,
}: {
  onFacebook: () => void;
  onTwitter: () => void;
  onInstagram: () => void;
  onTiktok: () => void;
  onCopyLink: () => void;
}) => {
  const btn =
    "flex h-10 w-10 items-center justify-center rounded-full text-white shadow-md transition-all duration-300 hover:scale-110 hover:shadow-lg active:scale-95";

  return (
    <div className="flex flex-nowrap items-center gap-3">
      <span className="flex items-center gap-1.5 text-sm font-medium text-gray-500">
        <Share2 className="h-4 w-4" />
        Share
      </span>
      <button
        type="button"
        onClick={onFacebook}
        aria-label="Share on Facebook"
        className={`${btn} bg-[#1877F2]`}
      >
        <FaFacebook className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={onInstagram}
        aria-label="Share on Instagram"
        className={`${btn} bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF]`}
      >
        <FaInstagram className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={onTiktok}
        aria-label="Share on TikTok"
        className={`${btn} bg-black`}
      >
        <BsTiktok className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={onTwitter}
        aria-label="Share on Twitter"
        className={`${btn} bg-[#1DA1F2]`}
      >
        <FaTwitter className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={onCopyLink}
        aria-label="Copy product link"
        className="flex h-10 w-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-gray-200 bg-white text-sm font-medium text-gray-600 shadow-sm transition-all hover:scale-105 hover:shadow-md sm:w-auto sm:px-4"
      >
        <Link2 className="h-4 w-4" />
        <span className="hidden sm:inline">Copy Link</span>
      </button>
    </div>
  );
};

export const MetaPills = ({
  brand,
  brandSlug,
  origin,
  category,
  categorySlug,
  brandRoute,
  categoryRoute,
}: {
  brand: string;
  brandSlug: string;
  origin: string;
  category: string;
  categorySlug: string;
  brandRoute: (slug: string) => string;
  categoryRoute: (slug: string) => string;
}) => (
  <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
    <Link
      href={brandRoute(brandSlug)}
      className="font-medium text-[#8a1538] hover:underline"
    >
      {brand}
    </Link>
    {origin?.trim() ? (
      <>
        <span className="text-gray-300">•</span>
        <span className="inline-flex items-center gap-1">
          <Globe className="h-3.5 w-3.5" />
          {origin.trim()}
        </span>
      </>
    ) : null}
    <span className="text-gray-300">•</span>
    <Link
      href={categoryRoute(categorySlug)}
      className="font-medium text-[#8a1538] hover:underline"
    >
      {category}
    </Link>
  </div>
);

export const ShortDescription = ({
  text,
  expanded,
  onToggle,
}: {
  text: string;
  expanded: boolean;
  onToggle: () => void;
}) => {
  if (!text) return null;
  const preview =
    text.length > 160 && !expanded ? `${text.slice(0, 160).trim()}…` : text;

  return (
    <div className="rounded-2xl border border-gray-100 bg-white/50 px-4 py-3">
      <p className="text-sm leading-relaxed text-gray-600">{preview}</p>
      {text.length > 160 && (
        <button
          type="button"
          onClick={onToggle}
          className="mt-2 text-sm font-semibold text-[#8a1538] hover:underline"
        >
          {expanded ? "Read less" : "Read more"}
        </button>
      )}
    </div>
  );
};

export const StickyMobileBar = ({
  discountPrice,
  price,
  quantity,
  onDecrease,
  onIncrease,
  onAddToCart,
  onBuyNow,
  isAvailable,
  visible,
}: {
  discountPrice: number;
  price: number;
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  onAddToCart: () => void;
  onBuyNow: () => void;
  isAvailable: boolean;
  visible: boolean;
}) => {
  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Quick purchase actions"
      className="border-[#8a1538]/15 fixed inset-x-0 bottom-[4.25rem] z-[100] border-t bg-white/95 px-4 py-3 shadow-[0_-8px_32px_rgba(0,0,0,0.12)] backdrop-blur-xl md:hidden"
    >
      <div className="mx-auto flex max-w-lg flex-col gap-2.5">
        <div className="flex items-center justify-between gap-3">
          <PriceBlock
            discountPrice={discountPrice}
            price={price}
            layout="compact"
          />
          <QuantityPicker
            quantity={quantity}
            onDecrease={onDecrease}
            onIncrease={onIncrease}
            size="sm"
          />
        </div>
        <ActionButtons
          onAddToCart={onAddToCart}
          onBuyNow={onBuyNow}
          onWishlist={() => {}}
          isAvailable={isAvailable}
          isInWishlist={false}
          layout="sticky"
        />
      </div>
    </div>
  );
};

export const specIconMap = {
  Code: Hash,
  SKU: Tag,
  Brand: Store,
  Origin: Globe,
  Size: Package,
  Category: Sparkles,
  Status: PackageCheck,
} as const;
