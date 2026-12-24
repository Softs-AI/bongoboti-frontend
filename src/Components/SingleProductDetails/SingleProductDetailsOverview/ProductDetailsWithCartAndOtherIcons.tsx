"use client";
import { valuePath } from "@/services/attributeServices";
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
import { gtmDataLayerDataPass, trackAddToWishlist } from "@/lib/gtm";
import { addToCartApi } from "@/services/cartServices";
import { addToCheckoutApi } from "@/services/checkoutServices";
import { addToWishListApi } from "@/services/wishlistServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateUserData } from "@/services/invalidateUserData";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useContext, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { AiFillHeart, AiOutlineHeart } from "react-icons/ai";
import { FiMinus, FiPlus, FiShare2, FiZap } from "react-icons/fi";
import { IoCartOutline } from "react-icons/io5";
import { BsTiktok } from "react-icons/bs";
import { FaFacebookF, FaInstagram, FaTwitter } from "react-icons/fa";
import { PiHandCoins, PiHeadset, PiSealCheck } from "react-icons/pi";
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
  { icon: PiSealCheck, title: "100% Authentic", detail: "Genuine products" },
  { icon: PiHandCoins, title: "Secure Payment", detail: "Cash on delivery" },
  // Phone from admin → Shop Settings; without one, point to the contact page.
  contact.phone
    ? {
        icon: PiHeadset,
        title: "Help Center",
        detail: contact.phoneDisplay,
        href: contact.phoneHref,
      }
    : {
        icon: PiHeadset,
        title: "Help Center",
        detail: "Contact us",
        href: "/contact-us",
      },
];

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
  /** The product's details, set under the buy box, or beside it on a very
   * wide screen. The short intro is left out when they already say it. */
  children?: ReactNode;
}

const ProductDetailsWithCartAndOtherIcons = ({
  productDetails,
  accessToken,
  variantOptions,
  selectedVariant,
  selectedVariantId,
  onSelectVariant,
  children,
}: Props) => {
  const { details, categorySlug, slug, sku } = productDetails;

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
    variantLabel,
    isAvailable,
    isPreOrder,
    productCategory,
    attributes,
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

  const introText = details?.trim() ?? "";
  const normalizedDetails =
    children && saysAll(productDetails.productDescription, introText)
      ? ""
      : introText;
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
        variantLabel: variantLabel,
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
          variantLabel: variantLabel,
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
      const { action, button } = (
        event as CustomEvent<{
          action: ProductGalleryAction;
          button?: HTMLElement | null;
        }>
      ).detail;
      if (!canOrder) return;
      if (action === "addToCart") handleAddToCart(button);
      else if (action === "buyNow") handleCheckout();
    };
    window.addEventListener(PRODUCT_GALLERY_ACTION, onGalleryAction);
    return () =>
      window.removeEventListener(PRODUCT_GALLERY_ACTION, onGalleryAction);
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

  /* What the saree is, at a glance. The category and each attribute value open
     their listing. */
  type ProductFact = {
    key: string;
    label: string;
    values: { name: string; href?: string }[];
  };
  const facts: ProductFact[] = [
    ...(productCategory
      ? [
          {
            key: "category",
            label: "Category",
            values: [
              {
                name: productCategory,
                href: ROUTES.PRODUCTS.CATEGORY(categorySlug),
              },
            ],
          },
        ]
      : []),
    ...(attributes ?? []).map((attribute) => ({
      key: attribute.slug,
      label: attribute.name,
      values: attribute.values.map((value) => ({
        name: value.name,
        href: valuePath(attribute.slug, value.slug),
      })),
    })),
    { key: "code", label: "Code", values: [{ name: sku?.trim() || id }] },
  ].filter((fact) => fact.values.length);

  return (
    <div
      className={`min-w-0 flex-1 ${
        children
          ? "min-[1700px]:grid min-[1700px]:grid-cols-2 min-[1700px]:items-start min-[1700px]:gap-16"
          : ""
      }`}
    >
      <div className="min-w-0">
        {brand ? (
          productDetails.brandSlug ? (
            <Link
              href={ROUTES.BRANDS.VIEW(productDetails.brandSlug)}
              className="inline-block rounded text-[15px] font-medium leading-7 text-[#8a1538] decoration-[#d9b26a] decoration-[1.5px] underline-offset-[6px] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8a1538]"
            >
              {brand}
            </Link>
          ) : (
            <p className="m-0 text-[15px] leading-7 text-[#8a1538]">{brand}</p>
          )
        ) : null}
        <h1
          className={`${displayFont.className} mb-3 mt-1 text-[28px] font-semibold leading-[1.15] tracking-[-0.01em] text-[#2b1016] [text-wrap:balance] lg:mb-4 lg:text-[38px] xl:text-[42px]`}
        >
          {name ?? productDetails?.name ?? ""}
        </h1>
        {!isAvailable ? (
          <p
            className={`m-0 mb-3 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold ${
              isPreOrder
                ? "bg-[#f8ead0] text-[#6b1030]"
                : "bg-[#f3dfe4] text-[#8a1538]"
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {isPreOrder ? "Pre-order" : "Out of stock"}
          </p>
        ) : null}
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

        <div className="mt-5 hidden md:block">
          <OfferPrice
            price={price}
            discountPrice={discountPrice}
            className="text-[34px] font-semibold tracking-tight text-[#5f0e27] lg:text-[42px]"
            strikeClassName="ml-1 text-base font-normal text-slate-400 line-through"
            variant="detail"
          />

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <QuantityStepper
              quantity={quantity}
              onChange={handleChangeQuantity}
            />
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

          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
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
                onClick={() =>
                  shareProduct({ platform: "facebook", text: name })
                }
                className={`${socialBtn} hover:border-[#1877F2] hover:bg-[#1877F2]`}
                aria-label="facebook-share"
                title="Share on Facebook"
              >
                <FaFacebookF />
              </button>
              <button
                onClick={() =>
                  shareProduct({ platform: "twitter", text: name })
                }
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
          <section className="mt-5">
            <p className="m-0 text-base leading-7 text-[#4a3d41]">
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

        <dl className="m-0 mt-6 grid grid-cols-2 gap-y-4 border-0 border-y border-solid border-[#e6cfa3] py-4 sm:grid-cols-3 md:grid-cols-2 lg:mt-8 xl:grid-cols-3">
          {facts.map((fact) => (
            <div key={fact.key} className="min-w-0 pr-4">
              <dt className="text-sm font-normal leading-5 text-[#80606a]">
                {fact.label}
              </dt>
              <dd className="m-0 mt-0.5 text-base font-semibold leading-6 text-[#2b1016]">
                {fact.values.map((value, index) => (
                  <span key={value.name}>
                    {index ? ", " : ""}
                    {value.href ? (
                      <Link href={value.href} className={factLinkClass}>
                        {value.name}
                      </Link>
                    ) : (
                      value.name
                    )}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>

        <ul className="m-0 mt-6 grid list-none grid-cols-3 gap-x-2 rounded-2xl bg-[#fbf4f5] px-2 py-5 sm:px-4">
          {trustPoints.map(({ icon: Icon, title, detail, href }) => {
            const body = (
              <>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-2xl text-[#8a1538]">
                  <Icon aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold leading-5 text-[#2b1016]">
                    {title}
                  </span>
                  <span className="block whitespace-nowrap text-xs leading-5 text-[#6d5a60] sm:text-[13px]">
                    {detail}
                  </span>
                </span>
              </>
            );

            return (
              <li key={title} className="m-0">
                {href ? (
                  <a href={href} className={`${trustClass} hover:opacity-80`}>
                    {body}
                  </a>
                ) : (
                  <div className={trustClass}>{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      {children ? (
        <div className="mt-8 min-w-0 min-[1700px]:mt-0">{children}</div>
      ) : null}
    </div>
  );
};

export default ProductDetailsWithCartAndOtherIcons;

/** Outlined companion to Buy now. */
const cartBtn =
  "cart-beat-btn flex h-12 flex-1 items-center justify-center gap-2 px-4 text-sm font-semibold disabled:cursor-not-allowed";
/** The main call to action; its colour and hover light live in globals.css (.buy-now-btn). */
const buyNowBtn =
  "buy-now-btn flex h-12 flex-1 items-center justify-center gap-2 px-4 text-base font-bold disabled:cursor-not-allowed";
const factLinkClass =
  "rounded decoration-[#d9b26a] decoration-[1.5px] underline-offset-[5px] transition-colors hover:text-[#8a1538] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8a1538]";
const trustClass =
  "flex h-full flex-col items-center gap-2 rounded-lg text-center transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8a1538]";
/** Whether the full description already holds every sentence of the intro. */
const saysAll = (html = "", intro: string) => {
  const plain = (text: string) =>
    text
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  const full = plain(html);
  return intro
    .split(/[.।!?]\s+/)
    .every((sentence) => full.includes(plain(sentence)));
};
const ghostBtn =
  "flex min-h-[40px] items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[15px] font-medium text-[#4a3d41] transition hover:bg-[#fbf4f5] hover:text-[#8a1538]";
const socialBtn =
  "flex h-9 w-9 items-center justify-center rounded-full border border-solid border-[#e6cfa3] text-sm text-[#7a1232] transition hover:text-white";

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
        className="text-[32px] font-semibold tracking-tight text-[#5f0e27]"
        strikeClassName="ml-1 text-sm font-normal text-slate-400 line-through"
        variant="detail"
      />

      <div ref={actionsRef}>
        <div className="mt-4 flex items-center gap-2">
          <QuantityStepper
            quantity={quantity}
            onChange={handleChangeQuantity}
            compact
          />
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
