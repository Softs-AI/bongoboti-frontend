"use client";
import { useActiveOffers } from "@/hooks/useActiveOffers";
import { getFlatOfferUnitDiscount } from "@/utils/offerPricing";
import ProductsListSkeleton from "@/Components/ReusableComponents/Loaders/ProductListSkeleton";
import { NoProductsFound } from "@/Components/ReusableComponents/NoResultFound/NoResultFound";
import { notifyCartItemAdded } from "@/Components/utils/cartAddedEvent";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { notLoggedInModal } from "@/Components/utils/commonModal";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleProductOfList } from "@/Types/productTypes";
import { gtmDataLayerDataPass, trackAddToWishlist } from "@/lib/gtm";
import { addToCartApi } from "@/services/cartServices";
import { addToWishListApi } from "@/services/wishlistServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateUserData } from "@/services/invalidateUserData";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import ProductCard from "./ProductCard";
import { useContext, useRef, useState } from "react";
import { toast } from "react-hot-toast";

const Modal = dynamic(
  () => import("@/Components/ReusableComponents/Modal/Modal"),
  { ssr: false },
);

const AddToCartModal = dynamic(
  () => import("../AddToCartModal/AddToCartModal"),
  {
    ssr: false,
    loading: () => <div className="min-h-[180px] w-full rounded-lg bg-white" />,
  },
);

interface Props {
  productList?: SingleProductOfList[] | undefined;
  loading: boolean;
  accessToken: string;
  xxl: number;
  xl: number;
  lg: number;
  md: number;
  sm: number;
}
const ProductsListViewerTwo = ({
  productList,
  loading,
  accessToken,
  xxl,
  xl,
  lg,
  md,
  sm,
}: Props) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { wishlist, handleAddToLocalCart, userHeaderDetails }: ContextDataType =
    useContext(LocalDataContext);
  const { flatDiscount } = useActiveOffers();
  const [showModal, setShowModal] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<"cart" | "buyNow">("buyNow");
  const [selectedProductInfo, setSelectedProductInfo] =
    useState<SingleProductOfList>();

  const { api: AddToWishlistApi } = addToWishListApi();

  const { mutateAsync: addToWishlistMutateAsync } = useMutation(
    AddToWishlistApi,
    {
      onSuccess: () => {
        invalidateUserData(queryClient);
      },
    },
  );

  const handleAddToWishlist = async (product: SingleProductOfList) => {
    const productInfo = {
      productId: product._id,
    };

    if (accessToken) {
      toast.promise(
        addToWishlistMutateAsync(productInfo).then((res) => {
          trackAddToWishlist(
            {
              id: product.id,
              name: product.name,
              price: product.discountPrice,
              brand: product.brand,
              slug: product.slug,
              category: product.productCategory,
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

  const { api: AddToCartApi } = addToCartApi();

  const { mutateAsync: addToCartMutateAsync } = useMutation(AddToCartApi, {
    onSuccess: () => {
      invalidateUserData(queryClient);
    },
  });

  // Create refs for each product
  const productImgRefs = useRef<(HTMLImageElement | null)[]>([]);

  const handleAddToCart = async (
    product: SingleProductOfList,
    imgRef?: HTMLImageElement | null,
  ) => {
    // Variant products need an explicit choice, so the modal takes over
    // instead of silently adding the base product.
    if (product?.variants?.length) {
      setSelectedProductInfo(product);
      setModalMode("cart");
      setShowModal(true);
      return;
    }

    const productInfo = {
      productId: product?._id || "",
      quantity: 1,
      price: product?.discountPrice,
    };

    const addToCartDataLayer = {
      event: "add_to_cart",
      value: product.discountPrice,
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
          item_id: product.id,
          item_name: product.name,
          price: product.discountPrice,
          item_brand: product.brand,
          slug: product.slug,
          sku: product?.id?.replace(/^[A-Z]+-/, ""),
          item_category: product.productCategory,
        },
      ],
    };
    gtmDataLayerDataPass(addToCartDataLayer);

    if (accessToken) {
      toast.promise(
        // Announce only once the add has actually resolved, so the prompt never
        // appears for a request that failed.
        addToCartMutateAsync(productInfo).then((res) => {
          notifyCartItemAdded({
            name: product?.name,
            imageUrl: product?.mainImageUrl,
            price: product?.discountPrice,
            quantity: 1,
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
      handleAddToLocalCart({ ...product, quantity: 1 });
      toast.success("Product Added to cart Successful");
    }

    if (imgRef) {
      const { flyToCartAnimation } = await import(
        "@/Components/utils/flyToCartAnimation"
      );

      flyToCartAnimation({
        imgRef: imgRef,
        product: {
          name: product.name,
          price: product.discountPrice,
          imageUrl: generateProductImage(product.mainImageUrl),
        },
      });
    }
  };

  return (
    <div>
      {!loading ? (
        <>
          {productList?.length ? (
            <div
              className={`grid gap-2.5 md:gap-4 2xl:grid-cols-${xxl} xl:grid-cols-${xl} lg:grid-cols-${lg} md:grid-cols-${md} sm:grid-cols-${sm} grid-cols-2 `}
            >
              {productList?.map((product: SingleProductOfList, idx: number) => {
                const finalPrice =
                  product.discountPrice -
                  getFlatOfferUnitDiscount(product.discountPrice, flatDiscount);
                const isProductInWishlist = wishlist?.some(
                  (wishlistProduct: any) =>
                    wishlistProduct.productId === product.id,
                );
                return (
                  <ProductCard
                    key={product.id}
                    product={product}
                    finalPrice={finalPrice}
                    offerLabel={flatDiscount?.label || "Offer"}
                    isInWishlist={isProductInWishlist}
                    imageRef={(el) => {
                      productImgRefs.current[idx] = el;
                    }}
                    onWishlist={() => handleAddToWishlist(product)}
                    onAddToCart={() => handleAddToCart(product, productImgRefs.current[idx])}
                    onBuyNow={() => {
                      setSelectedProductInfo(product);
                      setModalMode("buyNow");
                      setShowModal(true);
                    }}
                  />
                );
              })}
            </div>
          ) : (
            <NoProductsFound />
          )}
        </>
      ) : (
        <ProductsListSkeleton />
      )}
      {showModal && selectedProductInfo ? (
        <Modal showModal={showModal} setShowModal={setShowModal}>
          <div className="flex w-full items-center justify-center">
            <AddToCartModal
              product={selectedProductInfo}
              mode={modalMode}
              handleClose={() => setShowModal(false)}
              accessToken={accessToken}
            />
          </div>
        </Modal>
      ) : null}
    </div>
  );
};

export default ProductsListViewerTwo;
