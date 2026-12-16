"use client";
import OfferPrice from "@/Components/ReusableComponents/OfferPrice/OfferPrice";
import {
  maximumQuantityModal,
  minimumQuantityModal,
  notLoggedInModal,
} from "@/Components/utils/commonModal";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import {
  SingleProductDetailsType,
  SingleProductOfList,
} from "@/Types/productTypes";
import { SingleWishlistItem } from "@/Types/wishlistTypes";
import icon2 from "@/dummyImages/icon/credit-card.png";
import icon1 from "@/dummyImages/icon/genuine.png";
import icon3 from "@/dummyImages/icon/headset.png";
import { gtmDataLayerDataPass, trackAddToWishlist } from "@/lib/gtm";
import { addToCartApi } from "@/services/cartServices";
import { addToCheckoutApi } from "@/services/checkoutServices";
import { addToWishListApi } from "@/services/wishlistServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateUserData } from "@/services/invalidateUserData";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { AiFillHeart, AiOutlineHeart } from "react-icons/ai";
import { FiMinus, FiPlus, FiShare2, FiZap } from "react-icons/fi";
import { IoCartOutline } from "react-icons/io5";
import { BsTiktok } from "react-icons/bs";
import { FaFacebookF, FaInstagram, FaTwitter } from "react-icons/fa";
import VariantSelector from "./VariantSelector";
import {
  PRODUCT_GALLERY_ACTION,
  type ProductGalleryAction,
} from "./ProductImageLightbox";
import { useProductVariants } from "./useProductVariants";
import { notifyCartItemAdded } from "@/Components/utils/cartAddedEvent";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { copyText, shareOrCopyLink } from "@/Components/utils/shareProduct";
import CompareToggleButton from "@/Components/Compare/CompareToggleButton";
import { useContactInfo } from "@/hooks/useContactInfo";
import { displayFont } from "@/utils/displayFont";
import type { ContactInfo } from "@/utils/contactInfo";

/**
 * The three reassurances under the buy box. "Cash on delivery" is the detail
 * under secure payment because COD is the only method checkout accepts.
 */
const trustPointsFor = (contact: ContactInfo) => [
  { icon: icon1, title: "100% Authentic", detail: "Genuine products" },
  { icon: icon2, title: "Secure Payment", detail: "Cash on delivery" },
  // Phone from admin → Shop Settings; without one, point to the contact page.
  contact.phone
    ? {
        icon: icon3,
        title: "Help Center",
        detail: contact.phoneDisplay,
        href: contact.phoneHref,
      }
    : {
        icon: icon3,
        title: "Help Center",
        detail: "Contact us",
        href: "/contact-us",
      },
];

/** Shared so the tel: card and the two plain ones cannot drift apart. */
const trustCardClass =
  "flex h-full flex-col items-center justify-start gap-1.5 rounded-xl border border-primary/20 bg-[#fdf7f8] px-2 py-3 text-center transition-colors hover:border-primary/40 sm:gap-2 sm:px-3 sm:py-4";

const DETAILS_PREVIEW_LENGTH = 150;

interface Props {
  productDetails: SingleProductDetailsType;
  accessToken: string;
  /**
   * Variant selection is optional: the product page owns it so the image
   * viewer can follow along, but standalone usages fall back to local state.
   */
  variantOptions?: SingleProductOfList[];
  selectedVariant?: SingleProductOfList;
  selectedVariantId?: string;
  onSelectVariant?: (variant: SingleProductOfList) => void;
}

const ProductDetailsWithCartAndOtherIcons = ({
  productDetails,
  accessToken,
  variantOptions,
  selectedVariant,
  selectedVariantId,
  onSelectVariant,
}: Props) => {
  const { details, origin, categorySlug, slug, sku, fabric, occasion } =
    productDetails;

  const localVariants = useProductVariants(productDetails);
  const isControlled = Boolean(onSelectVariant);

  const activeVariantOptions = isControlled
    ? (variantOptions ?? [])
    : localVariants.variantOptions;
  const activeVariant = isControlled
    ? selectedVariant
    : localVariants.selectedVariant;
  const activeVariantId = isControlled
    ? (selectedVariantId ?? productDetails?._id)
    : localVariants.selectedVariantId;

  // Everything below (price, stock, cart, checkout, wishlist) follows the
  // selected variant; with no variants it falls back to the base product.
  const {
    _id,
    id,
    name,
    price,
    discountPrice,
    deal,
    mainImageUrl,
    rating,
    brand,
    size,
    isAvailable,
    isPreOrder,
    productCategory,
  } = activeVariant ?? productDetails;
  // A pre-order product has normal ordering off but can still be ordered.
  const canOrder = Boolean(isAvailable || isPreOrder);

  const queryClient = useQueryClient();
  const router = useRouter();
  const {
    handleAddToLocalCart,
    wishlist,
    handleAddToLocalCheckout,
    userHeaderDetails,
  }: ContextDataType = useContext(LocalDataContext);

  const [quantity, setQuantity] = useState<number>(1);
  const trustPoints = trustPointsFor(useContactInfo());
  const [isAlreadyInWishlist, setIsAlreadyInWishlist] =
    useState<boolean>(false);
  const [isDetailsExpanded, setIsDetailsExpanded] = useState<boolean>(false);

  const normalizedDetails = details?.trim() ?? "";
  const hasLongDetails = normalizedDetails.length > DETAILS_PREVIEW_LENGTH;
  const visibleDetails =
    hasLongDetails && !isDetailsExpanded
      ? `${normalizedDetails.slice(0, DETAILS_PREVIEW_LENGTH)}...`
      : normalizedDetails;

  const handleSelectVariant = (variant: SingleProductOfList) => {
    (onSelectVariant ?? localVariants.selectVariant)(variant);
    setQuantity(1);
  };

  const handleChangeQuantity = (type: string) => {
    if (type === "increase") {
      if (quantity < 5) {
        setQuantity(quantity + 1);
      } else {
        maximumQuantityModal();
      }
    } else {
      if (quantity > 1) {
        setQuantity(quantity - 1);
      } else {
        minimumQuantityModal();
      }
    }
  };

  const { api: AddToCartApi } = addToCartApi();

  const { mutateAsync: addToCartMutateAsync } = useMutation(AddToCartApi, {
    onSuccess: () => {
      invalidateUserData(queryClient);
      setQuantity(1);
    },
  });

  /**
   * Picks where the fly-to-cart animation starts: the gallery photo when enough
   * of it is on screen, otherwise the button that was pressed. The sticky mobile
   * bar only appears once the buy box has scrolled away — usually taking the
   * photo with it — and a flight from off screen would come in from nowhere.
   */
  const flightOrigin = (button?: HTMLElement | null): HTMLElement | null => {
    const photo = document.querySelector<HTMLElement>(
      "[data-product-main-image]",
    );
    if (photo) {
      const rect = photo.getBoundingClientRect();
      const visible =
        Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
      if (rect.height > 0 && visible >= rect.height * 0.4) return photo;
    }
    return button ?? null;
  };

  const flyProductToCart = async (button?: HTMLElement | null) => {
    const origin = flightOrigin(button);
    if (!origin) return;

    // Loaded on demand, as the product lists do — it is only needed on a click.
    const { flyToCartAnimation } = await import(
      "@/Components/utils/flyToCartAnimation"
    );
    flyToCartAnimation({
      imgRef: origin,
      product: {
        name,
        price: discountPrice,
        imageUrl: generateProductImage(mainImageUrl),
      },
    });
  };

  const handleAddToCart = async (button?: HTMLElement | null) => {
    const productInfo = {
      productId: _id || "",
      quantity: quantity,
      price: discountPrice,
    };

    const addToCartDataLayer = {
      event: "add_to_cart",
      value: discountPrice,
      user_log_in_status: userHeaderDetails?.userDetails?.name
        ? "logged in"
        : "not logged in",
      user_id: userHeaderDetails?.userDetails?._id ?? "",
      user_name: userHeaderDetails?.userDetails?.name ?? "",
      user_phone_number: userHeaderDetails?.userDetails?.mobileNumber ?? "",
      user_email: userHeaderDetails?.userDetails?.email ?? "",
      user_zip: userHeaderDetails?.userDetails?.zipCode ?? "",
      user_district: userHeaderDetails?.userDetails?.district ?? "",
      items: [
        {
          item_id: id,
          item_name: name,
          price: discountPrice,
          item_brand: brand,
          slug: slug,
          item_category: productCategory,
          sku: id?.replace(/^[A-Z]+-/, ""),
        },
      ],
    };
    gtmDataLayerDataPass(addToCartDataLayer);

    if (accessToken) {
      toast.promise(
        addToCartMutateAsync(productInfo).then((res) => {
          notifyCartItemAdded({
            name,
            imageUrl: mainImageUrl,
            price: discountPrice,
            quantity,
          });
          return res;
        }),
        {
          success: "Product Added to cart Successful",
          error: "Error Adding Product to cart",
          loading: "Adding Product to cart",
        },
        {
          id: "add-to-cart-product",
        },
      );
    } else {
      const data = {
        _id: _id,
        id: id,
        name: name,
        size: size,
        price: price,
        discountPrice: discountPrice,
        deal: deal,
        mainImageUrl,
        rating: rating,
        brand: brand,
        isAvailable: isAvailable,
        quantity: quantity,
      };
      handleAddToLocalCart(data);
      toast.success("Product Added to cart Successful");
      notifyCartItemAdded({
        name,
        imageUrl: mainImageUrl,
        price: discountPrice,
        quantity,
      });
    }

    flyProductToCart(button);
  };

  const { api: AddToWishlistApi } = addToWishListApi();

  const { mutateAsync: addToWishlistMutateAsync } = useMutation(
    AddToWishlistApi,
    {
      onSuccess: () => {
        invalidateUserData(queryClient);
      },
    },
  );

  const handleAddToWishlist = async () => {
    const productInfo = {
      productId: _id,
    };

    if (accessToken) {
      toast.promise(
        addToWishlistMutateAsync(productInfo).then((res) => {
          trackAddToWishlist(
            {
              id: id,
              name: name,
              price: discountPrice,
              brand: brand,
              slug: slug,
              category: productCategory,
            },
            userHeaderDetails?.userDetails,
          );
          return res;
        }),
        {
          success: "Product Added to Wishlist Successful",
          error: "Error Adding Product to Wishlist",
          loading: "Adding Product to Wishlist",
        },
        {
          id: "add-to-wishlist-product",
        },
      );
    } else {
      notLoggedInModal(() => router.push(ROUTES.LOG_IN("")));
    }
  };

  const { api: AddToCheckoutApi } = addToCheckoutApi();

  const { mutateAsync: addToCheckoutMutateAsync } = useMutation(
    AddToCheckoutApi,
    {
      onSuccess: () => {
        router.push(ROUTES.CHECKOUT);
      },
    },
  );

  const handleCheckout = () => {
    const data = {
      products: [
        {
          productDetails: _id,
          quantity: quantity,
        },
      ],
    };
    if (accessToken) {
      toast.promise(
        addToCheckoutMutateAsync(data),
        {
          success: "Product Added to checkout Successful",
          error: "Error Adding Product to checkout",
          loading: "Adding Product to checkout",
        },
        {
          id: "add-to-checkout-product",
        },
      );
    } else {
      const products = [
        {
          _id: _id,
          id: id,
          name: name,
          brand: brand,
          size: size,
          image: mainImageUrl,
          discountPrice: discountPrice,
          price: price,
          quantity: quantity,
          productCategory: productCategory,
        },
      ];
      handleAddToLocalCheckout(products);
      toast.success("Added for checkout");
      router.push(ROUTES.CHECKOUT);
    }
  };

  // The full-screen photo viewer's Add to cart / Buy now land here, so both
  // places share one cart and checkout path (tracking included).
  useEffect(() => {
    const onGalleryAction = (event: Event) => {
      const { action, button } = (event as CustomEvent<{
        action: ProductGalleryAction;
        button?: HTMLElement | null;
      }>).detail;
      if (!canOrder) return;
      if (action === "addToCart") handleAddToCart(button);
      else if (action === "buyNow") handleCheckout();
    };
    window.addEventListener(PRODUCT_GALLERY_ACTION, onGalleryAction);
    return () => window.removeEventListener(PRODUCT_GALLERY_ACTION, onGalleryAction);
  });

  useEffect(() => {
    if (productDetails && wishlist?.length) {
      const isExist = wishlist.some(
        (single: SingleWishlistItem) => single._id === _id,
      );
      setIsAlreadyInWishlist(isExist);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productDetails, wishlist]);

  // utils/shareProduct.ts
  const shareProduct = ({
    platform,
    text,
  }: {
    platform: "facebook" | "twitter" | "instagram" | "tiktok";
    text: string;
  }) => {
    const productUrl = `https://bongoboti.com/product/${slug}`;
    const encodedUrl = encodeURIComponent(productUrl);
    const encodedText = encodeURIComponent(text);

    switch (platform) {
      case "facebook":
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
          "_blank",
          "width=600,height=500",
        );
        break;

      case "twitter":
        window.open(
          `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`,
          "_blank",
          "width=600,height=500",
        );
        break;

      case "instagram":
      case "tiktok":
        void copyText(productUrl);
        window.open(
          platform === "instagram"
            ? "https://www.instagram.com/"
            : "https://www.tiktok.com/",
          "_blank",
        );
        break;
    }
  };

  /* The quick facts under the title, as chips. Category, fabric and
     occasion open the matching listing; the origin opens its weave page. */
  type ProductChip = { key: string; label?: string; value: string; href?: string };

  const originSlug = ORIGIN_PAGES.find((o) =>
    origin?.trim().toLowerCase().startsWith(o),
  );
  const productChips: ProductChip[] = [
    { key: "code", label: "Code", value: sku?.trim() || id },
    ...(origin?.trim()
      ? [
          {
            key: "origin",
            label: "Origin",
            value: origin.trim(),
            href: originSlug ? `/origin/${originSlug}` : undefined,
          },
        ]
      : []),
    ...(productCategory
      ? [
          {
            key: "category",
            value: productCategory,
            href: ROUTES.PRODUCTS.CATEGORY(categorySlug),
          },
        ]
      : []),
    ...namesOf(fabric).map((f) => ({
      key: `fabric-${f}`,
      label: "Fabric",
      value: f,
      href: ROUTES.PRODUCTS.FABRIC(f),
    })),
    ...namesOf(occasion).map((o) => ({
      key: `occasion-${o}`,
      value: o,
      href: ROUTES.PRODUCTS.OCCASION(o),
    })),
  ];

  return (
    <div className="flex-1 px-1 text-black md:px-2">
      <div className="md:flex  md:flex-col md:justify-between">
        <h1
          className={`${displayFont.className} mb-1 mt-1 text-2xl font-semibold leading-tight text-[#200f13] md:mt-0 lg:text-[2rem]`}
        >
          {name ?? productDetails?.name ?? ""}
        </h1>
        <VariantSelector
          variants={activeVariantOptions}
          selectedVariantId={activeVariantId}
          onSelect={handleSelectVariant}
        />
        <SmallScreenComponent
          discountPrice={discountPrice}
          price={price}
          handleAddToCart={handleAddToCart}
          handleChangeQuantity={handleChangeQuantity}
          handleCheckout={handleCheckout}
          quantity={quantity}
          handleAddToWishlist={handleAddToWishlist}
          isAvailable={canOrder}
          isPreOrder={Boolean(isPreOrder)}
          slug={slug}
          name={name}
        />

        <ul className="!ml-0 mt-3 flex list-none flex-wrap gap-2">
          {!isAvailable ? (
            <li className="!mb-0">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                  isPreOrder
                    ? "bg-fuchsia-50 text-fuchsia-700"
                    : "bg-red-50 text-red-600"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isPreOrder ? "bg-fuchsia-500" : "bg-red-500"
                  }`}
                />
                {isPreOrder ? "Pre-order" : "Out of stock"}
              </span>
            </li>
          ) : null}
          {productChips.map((chip) => {
            const body = (
              <>
                {chip.label ? (
                  <span className="text-gray-400">{chip.label}</span>
                ) : null}
                <span className="font-semibold text-[#200f13]">{chip.value}</span>
              </>
            );
            return (
              <li key={chip.key} className="!mb-0">
                {chip.href ? (
                  <Link href={chip.href} className={`${chipClass} ${chipLinkClass}`}>
                    {body}
                  </Link>
                ) : (
                  <span className={chipClass}>{body}</span>
                )}
              </li>
            );
          })}
        </ul>
        <div className="mt-4 hidden md:block">
          <OfferPrice
            price={price}
            discountPrice={discountPrice}
            className="text-3xl font-bold tracking-tight text-gray-900 lg:text-4xl"
            strikeClassName="ml-1 text-base font-normal text-slate-400 line-through"
            variant="detail"
          />

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <QuantityStepper quantity={quantity} onChange={handleChangeQuantity} />
            <div className="flex min-w-[260px] flex-1 gap-3">
              <button
                className={cartBtn}
                onClick={(event) => handleAddToCart(event.currentTarget)}
                aria-label="addToCartButton"
                disabled={!canOrder}
              >
                <IoCartOutline className="text-lg" />
                Add to cart
              </button>
              <button
                className={buyNowBtn}
                onClick={() => handleCheckout()}
                aria-label="buyNowButton"
                disabled={!canOrder}
              >
                <FiZap className="text-base" />
                {isPreOrder ? "Pre-order now" : "Buy now"}
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#efdee2] pt-3">
            <div className="-ml-2.5 flex items-center gap-1">
              <button
                onClick={() => handleAddToWishlist()}
                className={`${ghostBtn} ${isAlreadyInWishlist ? "text-red-500" : ""}`}
                aria-label="addToWishlistButton"
              >
                {isAlreadyInWishlist ? (
                  <AiFillHeart className="text-lg" />
                ) : (
                  <AiOutlineHeart className="text-lg" />
                )}
                <span>{isAlreadyInWishlist ? "In wishlist" : "Wishlist"}</span>
              </button>
              <CompareToggleButton slug={slug} className={ghostBtn} />
              <button
                type="button"
                onClick={() =>
                  shareOrCopyLink(`https://bongoboti.com/product/${slug}`, name)
                }
                className={ghostBtn}
                aria-label="Share this product"
              >
                <FiShare2 className="text-base" />
                <span>Share</span>
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => shareProduct({ platform: "facebook", text: name })}
                className={`${socialBtn} hover:border-[#1877F2] hover:bg-[#1877F2]`}
                aria-label="facebook-share"
                title="Share on Facebook"
              >
                <FaFacebookF />
              </button>
              <button
                onClick={() => shareProduct({ platform: "twitter", text: name })}
                className={`${socialBtn} hover:border-sky-500 hover:bg-sky-500`}
                aria-label="twitter-share"
                title="Share on X / Twitter"
              >
                <FaTwitter />
              </button>
              <button
                onClick={() => {
                  shareProduct({ platform: "instagram", text: name });
                  toast.success("Link copied! Paste it on Instagram.");
                }}
                className={`${socialBtn} hover:border-pink-500 hover:bg-pink-500`}
                aria-label="instagram-share"
                title="Copy link for Instagram"
              >
                <FaInstagram />
              </button>
              <button
                onClick={() => {
                  shareProduct({ platform: "tiktok", text: name });
                  toast.success("Link copied! Paste it on TikTok.");
                }}
                className={`${socialBtn} hover:border-black hover:bg-black`}
                aria-label="tiktok-share"
                title="Copy link for TikTok"
              >
                <BsTiktok />
              </button>
            </div>
          </div>
        </div>
        {normalizedDetails ? (
          <section className="my-2" aria-labelledby="product-details-heading">
            <p className="text-sm font-normal leading-6 text-[#5f1d2d]">
              {visibleDetails}
            </p>
            {hasLongDetails ? (
              <button
                type="button"
                className="mt-1 text-sm font-semibold text-[#8a1538] transition-colors hover:text-[#7d0e2a]"
                onClick={() => setIsDetailsExpanded((prev) => !prev)}
              >
                {isDetailsExpanded ? "See less" : "Read more"}
              </button>
            ) : null}
          </section>
        ) : null}
        <div className="mt-4 grid grid-cols-3 items-stretch gap-2 sm:mt-5 sm:gap-3">
          {trustPoints.map(({ icon, title, detail, href }) => {
            const body = (
              <>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 sm:h-11 sm:w-11">
                  <Image
                    src={icon}
                    alt=""
                    height={100}
                    width={100}
                    className="h-auto w-[18px] sm:w-[22px]"
                  />
                </span>
                <span className="text-[11px] font-semibold leading-tight text-[#571525] sm:text-xs">
                  {title}
                </span>
                <span className="text-[10px] leading-tight text-[#6f3040] sm:text-[11px]">
                  {detail}
                </span>
              </>
            );

            return href ? (
              <a key={title} href={href} className={trustCardClass}>
                {body}
              </a>
            ) : (
              <div key={title} className={trustCardClass}>
                {body}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsWithCartAndOtherIcons;

/** Outlined companion to Buy now. */
const cartBtn =
  "flex h-12 flex-1 items-center justify-center gap-2 rounded-full border border-[#200f13] bg-white px-4 text-sm font-semibold text-[#200f13] transition hover:bg-[#200f13] hover:text-white active:scale-[0.98] disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-white disabled:text-gray-400";
/** The animated call to action; the shine, glow and icon wiggle live in globals.css (.buy-now-btn). */
const buyNowBtn =
  "buy-now-btn flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold uppercase tracking-[0.12em] text-white transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed";
const chipClass =
  "inline-flex items-center gap-1.5 rounded-full border border-[#ecdfe2] bg-white px-3 py-1.5 text-xs";
const chipLinkClass =
  "transition hover:border-[#200f13] hover:bg-[#faf6f4]";
/**
 * Fabric and occasion arrive as a string, a list of strings or a list of
 * `{ name }` records depending on the endpoint; this flattens any of them to
 * clean names.
 */
const namesOf = (value: unknown): string[] => {
  const list = Array.isArray(value) ? value : value ? [value] : [];
  return list
    .map((item) =>
      typeof item === "string"
        ? item
        : typeof item === "object" && item
          ? String((item as { name?: unknown; label?: unknown }).name ?? (item as { label?: unknown }).label ?? "")
          : "",
    )
    .map((name) => name.trim())
    .filter(Boolean);
};

/** Weave pages that exist under /origin/<slug>. */
const ORIGIN_PAGES = ["dhakai", "tangail", "benarasi"];
const ghostBtn =
  "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-gray-600 transition hover:bg-[#faf3f5] hover:text-[#6b1030]";
const socialBtn =
  "flex h-8 w-8 items-center justify-center rounded-full border border-[#eddadf] text-[13px] text-gray-500 transition hover:text-white";

const QuantityStepper = ({
  quantity,
  onChange,
  compact = false,
}: {
  quantity: number;
  onChange: (type: string) => void;
  compact?: boolean;
}) => (
  <div className="flex h-12 shrink-0 items-center rounded-full border border-[#e2c6cd] bg-white">
    <button
      type="button"
      className={`flex h-full items-center justify-center rounded-l-full pl-1 text-gray-600 transition hover:bg-[#faf3f5] hover:text-[#6b1030] disabled:text-gray-300 ${compact ? "w-9" : "w-10"}`}
      onClick={() => onChange("decrease")}
      disabled={quantity <= 1}
      aria-label="minusButton"
    >
      <FiMinus />
    </button>
    <span
      className={`text-center text-sm font-semibold tabular-nums text-gray-900 ${compact ? "w-7" : "w-9"}`}
      aria-live="polite"
    >
      {quantity}
    </span>
    <button
      type="button"
      className={`flex h-full items-center justify-center rounded-r-full pr-1 text-gray-600 transition hover:bg-[#faf3f5] hover:text-[#6b1030] ${compact ? "w-9" : "w-10"}`}
      onClick={() => onChange("increase")}
      aria-label="plusButton"
    >
      <FiPlus />
    </button>
  </div>
);

interface Small {
  discountPrice: number;
  price: number;
  /** Whether the buttons are enabled — in stock or on pre-order. */
  isAvailable: boolean;
  isPreOrder: boolean;
  handleChangeQuantity: (type: string) => void;
  quantity: number;
  handleAddToCart: (button?: HTMLElement | null) => void;
  handleCheckout: () => void;
  handleAddToWishlist: () => void;
  /** For the Compare and Share buttons. */
  slug: string;
  name: string;
}

const SmallScreenComponent = ({
  discountPrice,
  price,
  handleChangeQuantity,
  quantity,
  handleAddToCart,
  handleCheckout,
  handleAddToWishlist,
  isAvailable,
  isPreOrder,
  slug,
  name,
}: Small) => {
  const [isActionFloating, setIsActionFloating] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);

  // The floating bar shows whenever the in-page Add to cart / Buy now buttons
  // are out of sight (still below the fold, or scrolled past) and hides while
  // they are on screen. The top margin skips the fixed header, the bottom one
  // the mobile tab bar, so buttons hidden behind either count as not visible.
  useEffect(() => {
    const target = actionsRef.current;
    if (!target) return;

    if (typeof IntersectionObserver === "undefined") {
      const handleScroll = () => setIsActionFloating(window.scrollY > 400);
      handleScroll();
      window.addEventListener("scroll", handleScroll, { passive: true });
      return () => window.removeEventListener("scroll", handleScroll);
    }

    const observer = new IntersectionObserver(
      ([entry]) => setIsActionFloating(!entry.isIntersecting),
      { rootMargin: "-110px 0px -65px 0px", threshold: 0 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    // <div className={`block md:hidden ${isActionFloating ? "pb-24" : ""}`}>
    <div className="block md:hidden">
      <OfferPrice
        price={price}
        discountPrice={discountPrice}
        className="text-[26px] font-bold tracking-tight text-gray-900"
        strikeClassName="ml-1 text-sm font-normal text-slate-400 line-through"
        variant="detail"
      />

      <div ref={actionsRef}>
      <div className="mt-4 flex items-center gap-2">
        <QuantityStepper quantity={quantity} onChange={handleChangeQuantity} compact />
        <button
          className={cartBtn}
          onClick={(event) => handleAddToCart(event.currentTarget)}
          disabled={!isAvailable}
          aria-label="addToCartButton"
        >
          <IoCartOutline className="text-lg" />
          Add to cart
        </button>
      </div>
      <button
        onClick={() => handleCheckout()}
        className={`${buyNowBtn} mt-2 w-full`}
        disabled={!isAvailable}
        aria-label="buyNowButton"
      >
        <FiZap className="text-base" />
        {isPreOrder ? "Pre-order now" : "Buy now"}
      </button>
      </div>

      <div className="-ml-2.5 mt-2 flex items-center gap-1">
        <button className={ghostBtn} onClick={() => handleAddToWishlist()}>
          <AiOutlineHeart className="text-lg" />
          <span>Wishlist</span>
        </button>
        <CompareToggleButton slug={slug} className={ghostBtn} />
        <button
          type="button"
          onClick={() =>
            shareOrCopyLink(`https://bongoboti.com/product/${slug}`, name)
          }
          aria-label="Share this product"
          className={ghostBtn}
        >
          <FiShare2 className="text-base" />
          <span>Share</span>
        </button>
      </div>

      {isActionFloating && (
        <div className="fixed bottom-[calc(3.75rem+env(safe-area-inset-bottom))] left-0 right-0 z-50 border-t border-[#eddadf] bg-white/95 px-3 py-3 shadow-[0_-6px_20px_rgba(0,0,0,0.08)] backdrop-blur md:hidden">
          <div className="mx-auto flex max-w-screen-md items-center gap-2">
            <button
              className={cartBtn}
              onClick={(event) => handleAddToCart(event.currentTarget)}
              disabled={!isAvailable}
              aria-label="addToCartButton"
            >
              <IoCartOutline className="text-lg" />
              Add to cart
            </button>
            <button
              onClick={() => handleCheckout()}
              className={buyNowBtn}
              disabled={!isAvailable}
              aria-label="buyNowButton"
            >
              <FiZap className="text-base" />
              {isPreOrder ? "Pre-order" : "Buy now"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
