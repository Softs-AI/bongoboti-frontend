"use client";
import { valueText } from "@/services/attributeServices";
import {
  maximumQuantityModal,
  minimumQuantityModal,
  notLoggedInModal,
} from "@/Components/utils/commonModal";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleProductDetailsType } from "@/Types/productTypes";
import { SingleWishlistItem } from "@/Types/wishlistTypes";
import { gtmDataLayerDataPass, trackAddToWishlist } from "@/lib/gtm";
import { addToCartApi } from "@/services/cartServices";
import { addToCheckoutApi } from "@/services/checkoutServices";
import { addToWishListApi } from "@/services/wishlistServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateUserData } from "@/services/invalidateUserData";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  ActionButtons,
  MetaPills,
  MicroConversionRow,
  PriceBlock,
  ProductBadges,
  ProductSpecList,
  QuantityPicker,
  ShareButtons,
  ShortDescription,
  StarRating,
  StickyMobileBar,
  TrustBadgeRow,
  WhyShopCards,
  specIconMap,
} from "./ProductDetailsUI";

interface Props {
  productDetails: SingleProductDetailsType;
  accessToken: string;
}

const stripHtml = (html: string) =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const ProductDetailsWithCartAndOtherIconsTwo = ({
  productDetails,
  accessToken,
}: Props) => {
  const {
    name,
    details,
    id,
    brand,
    brandSlug,
    attributes,
    variantLabel,
    productCategory,
    categorySlug,
    isAvailable,
    price,
    discountPrice,
    deal,
    mainImageUrl,
    rating,
    slug,
    _id,
    sku,
    reviewCount,
    isTopSelling,
    isFeatured,
    isOnSale,
    productDescription,
  } = productDetails;

  const queryClient = useQueryClient();
  const router = useRouter();
  const {
    handleAddToLocalCart,
    wishlist,
    handleAddToLocalCheckout,
    userHeaderDetails,
  }: ContextDataType = useContext(LocalDataContext);

  const [quantity, setQuantity] = useState<number>(1);
  const [isAlreadyInWishlist, setIsAlreadyInWishlist] =
    useState<boolean>(false);
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const [isStickyVisible, setIsStickyVisible] = useState(false);
  const purchaseSectionRef = useRef<HTMLElement>(null);

  const shortDescription = useMemo(
    () => stripHtml(productDescription || details || ""),
    [productDescription, details],
  );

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

  const handleAddToCart = async () => {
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
        addToCartMutateAsync(productInfo),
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
    }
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

  useEffect(() => {
    if (productDetails && wishlist?.length) {
      const isExist = wishlist.some(
        (single: SingleWishlistItem) => single._id === _id,
      );
      setIsAlreadyInWishlist(isExist);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productDetails, wishlist]);

  useEffect(() => {
    const purchaseSection = purchaseSectionRef.current;
    if (!purchaseSection) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsStickyVisible(!entry.isIntersecting);
      },
      { threshold: 0, rootMargin: "0px 0px -80px 0px" },
    );

    observer.observe(purchaseSection);
    return () => observer.disconnect();
  }, []);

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
        navigator.clipboard.writeText(productUrl);
        window.open(
          platform === "instagram"
            ? "https://www.instagram.com/"
            : "https://www.tiktok.com/",
          "_blank",
        );
        break;
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`https://bongoboti.com/product/${slug}`);
    toast.success("Link copied to clipboard!");
  };

  const productSpecs = [
    { label: "Product Code", value: id, icon: specIconMap.Code },
    ...(sku?.trim()
      ? [{ label: "SKU", value: sku.trim(), icon: specIconMap.SKU }]
      : []),
    {
      label: "Brand",
      value: brand,
      href: ROUTES.BRANDS.VIEW(brandSlug),
      icon: specIconMap.Brand,
    },
    ...(attributes ?? []).map((attribute) => ({
      label: attribute.name,
      value: valueText(attribute),
      icon: specIconMap.Attribute,
    })),
    {
      label: "Category",
      value: productCategory,
      href: ROUTES.PRODUCTS.CATEGORY(categorySlug),
      icon: specIconMap.Category,
    },
    {
      label: "Availability",
      value: isAvailable ? "In Stock" : "Out of Stock",
      highlight: true,
      icon: specIconMap.Status,
    },
  ];

  return (
    <>
      <div
        className={`flex-1 space-y-5 px-1 text-gray-900 md:space-y-6 md:px-2 ${isStickyVisible ? "pb-44 md:pb-0" : "pb-20 md:pb-0"}`}
      >
        {/* ── Header ── */}
        <header className="space-y-3">
          <h1 className="text-2xl font-bold leading-tight tracking-tight text-gray-900 md:text-3xl lg:text-4xl">
            {name ?? ""}
          </h1>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <StarRating rating={rating} />
            {rating > 0 && (
              <span className="text-sm font-medium text-gray-600">
                {rating.toFixed(1)}
              </span>
            )}
            {reviewCount > 0 && (
              <Link
                href="#reviews"
                className="text-sm text-gray-500 transition-colors hover:text-[#8a1538]"
              >
                {reviewCount} review{reviewCount !== 1 ? "s" : ""}
              </Link>
            )}
            {/* <span className="hidden text-sm text-gray-300 sm:inline">|</span> */}
            {/* <span className="text-sm text-gray-500">Premium K-Beauty</span> */}
          </div>

          <MetaPills
            brand={brand}
            brandSlug={brandSlug}
            category={productCategory}
            categorySlug={categorySlug}
            brandRoute={ROUTES.BRANDS.VIEW}
            categoryRoute={ROUTES.PRODUCTS.CATEGORY}
          />
        </header>

        {/* ── Price + CTA (same order on all screens) ── */}
        <section
          ref={purchaseSectionRef}
          className="space-y-4 rounded-2xl border border-gray-100 bg-white/60 p-4 shadow-sm backdrop-blur-sm md:p-5"
        >
          <PriceBlock discountPrice={discountPrice} price={price} />
          <ProductBadges
            isTopSelling={isTopSelling}
            isFeatured={isFeatured}
            isOnSale={isOnSale}
            isAvailable={isAvailable}
          />

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Quantity
              </p>
              <QuantityPicker
                quantity={quantity}
                onDecrease={() => handleChangeQuantity("decrease")}
                onIncrease={() => handleChangeQuantity("increase")}
              />
            </div>
            <ActionButtons
              onAddToCart={handleAddToCart}
              onBuyNow={handleCheckout}
              onWishlist={handleAddToWishlist}
              isAvailable={isAvailable}
              isInWishlist={isAlreadyInWishlist}
              layout="desktop"
            />
            <ShareButtons
              onFacebook={() =>
                shareProduct({ platform: "facebook", text: name })
              }
              onTwitter={() =>
                shareProduct({ platform: "twitter", text: name })
              }
              onInstagram={() => {
                shareProduct({ platform: "instagram", text: name });
                toast.success("Link copied! Paste it on Instagram.");
              }}
              onTiktok={() => {
                shareProduct({ platform: "tiktok", text: name });
                toast.success("Link copied! Paste it on TikTok.");
              }}
              onCopyLink={handleCopyLink}
            />
          </div>
        </section>

        {/* ── Short description ── */}
        {/* <ShortDescription
          text={shortDescription}
          expanded={descriptionExpanded}
          onToggle={() => setDescriptionExpanded((v) => !v)}
        /> */}

        {/* ── Product specs (compact) ── */}
        <ProductSpecList specs={productSpecs} isAvailable={isAvailable} />

        {/* ── Trust badges ── */}
        {/* <TrustBadgeRow /> */}

        {/* ── Micro conversion ── */}
        {/* <MicroConversionRow rating={rating} /> */}

        {/* ── Why shop with us ── */}
        {/* <section className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
            Why Shop With Bongoboti
          </h3>
          <WhyShopCards />
        </section> */}
      </div>

      <StickyMobileBar
        discountPrice={discountPrice}
        price={price}
        quantity={quantity}
        onDecrease={() => handleChangeQuantity("decrease")}
        onIncrease={() => handleChangeQuantity("increase")}
        onAddToCart={handleAddToCart}
        onBuyNow={handleCheckout}
        isAvailable={isAvailable}
        visible={isStickyVisible}
      />
    </>
  );
};

export default ProductDetailsWithCartAndOtherIconsTwo;
