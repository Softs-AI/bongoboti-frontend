"use client";
import Link from "next/link";
import { FiArrowRight, FiShoppingBag, FiX } from "react-icons/fi";
import { displayFont } from "@/utils/displayFont";
import OfferPrice from "@/Components/ReusableComponents/OfferPrice/OfferPrice";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleWishlistItem } from "@/Types/wishlistTypes";
import { removeFromWishlist } from "@/services/wishlistServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateUserData } from "@/services/invalidateUserData";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useContext } from "react";
import { toast } from "react-hot-toast";
import { NoWishlistFound } from "../ReusableComponents/NoResultFound/NoResultFound";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import { deleteModal, notLoggedInModal } from "../utils/commonModal";
import { generateProductImage } from "../utils/GenerateProductImage";
import { addToCartApi } from "@/services/cartServices";
import { notifyCartItemAdded } from "@/Components/utils/cartAddedEvent";

interface Props {
  accessToken: string;
}
const WishlistPageOverview = ({ accessToken }: Props) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { wishlist, isWishlistLoading }: ContextDataType =
    useContext(LocalDataContext);

  const { api: AddToCartApi } = addToCartApi();

  const { mutateAsync: addToCartMutateAsync } = useMutation(AddToCartApi, {
    onSuccess: () => {
      invalidateUserData(queryClient);
    },
  });

  const handleAddToCart = async (
    id: string,
    product?: { name?: string; mainImageUrl?: string; discountPrice?: number },
  ) => {
    const productInfo = {
      productId: id || "",
      quantity: 1,
    };

    if (accessToken) {
      toast.promise(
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
    }
  };

  const { api: DeleteFromWishlistApi } = removeFromWishlist();

  const { mutateAsync: removeFromWishlistMutateAsync } = useMutation(
    DeleteFromWishlistApi,
    {
      onSuccess: () => {
        invalidateUserData(queryClient);
      },
    },
  );

  const handleDeleteFromWishlist = (id: string) => {
    if (accessToken) {
      deleteModal("wishlist", () =>
        toast.promise(
          removeFromWishlistMutateAsync(id),
          {
            success: "Product removed from wishlist Successful",
            error: "Error removing Product from wishlist",
            loading: "Removing Product from wishlist",
          },
          {
            id: "remove-from-checkout",
          },
        ),
      );
    } else {
      notLoggedInModal(() => router.push(ROUTES.LOG_IN("")));
    }
  };
  const count = wishlist?.length ?? 0;

  return (
    <div className="container mx-auto py-6 md:py-10">
      {/* Heading */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#ecdfe2] pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#b8893b]">
            Saved for later
          </p>
          <h1
            className={`${displayFont.className} mt-1 text-3xl font-semibold text-[#200f13] md:text-4xl`}
          >
            My Wishlist
          </h1>
          {!isWishlistLoading && count ? (
            <p className="mt-1 text-sm text-gray-500">
              {count} {count === 1 ? "piece" : "pieces"} you love
            </p>
          ) : null}
        </div>
        {count ? (
          <Link
            href={ROUTES.PRODUCTS.HOME}
            className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gray-600 transition hover:text-primary"
          >
            Continue shopping
            <FiArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </Link>
        ) : null}
      </div>

      {isWishlistLoading ? (
        <SpinnerLoader />
      ) : count ? (
        <ul className="!ml-0 mt-6 grid list-none grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:mt-8 md:grid-cols-3 lg:grid-cols-4">
          {wishlist.map((item: SingleWishlistItem) => (
            <WishlistCard
              key={item._id}
              item={item}
              onAddToCart={() =>
                handleAddToCart(item?.productId?._id, item?.productId)
              }
              onRemove={() => handleDeleteFromWishlist(item._id)}
            />
          ))}
        </ul>
      ) : (
        <NoWishlistFound />
      )}
    </div>
  );
};

/** One saved product: portrait photo, remove button, price and add-to-bag. */
const WishlistCard = ({
  item,
  onAddToCart,
  onRemove,
}: {
  item: SingleWishlistItem;
  onAddToCart: () => void;
  onRemove: () => void;
}) => {
  const product = item.productId;
  const href = ROUTES.PRODUCTS.VIEW(product?.slug);
  const off =
    product?.price > product?.discountPrice
      ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
      : 0;
  const soldOut = product?.isAvailable === false && !product?.isPreOrder;

  return (
    <li className="group !mb-0 flex flex-col">
      <div className="relative overflow-hidden rounded-2xl bg-[#f6ecee]">
        <Link href={href} className="relative block aspect-saree">
          <Image
            src={generateProductImage(product?.mainImageUrl)}
            alt={product?.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            className={`object-cover transition duration-700 group-hover:scale-105 ${
              soldOut ? "opacity-60 grayscale-[40%]" : ""
            }`}
          />
        </Link>

        {soldOut ? (
          <span className="absolute left-3 top-3 rounded-full bg-[#200f13] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
            Sold out
          </span>
        ) : off > 0 ? (
          <span className="absolute left-3 top-3 rounded-full bg-[#b8893b] px-2.5 py-1 text-[11px] font-bold text-white">
            -{off}%
          </span>
        ) : null}

        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${product?.name} from wishlist`}
          title="Remove from wishlist"
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow-sm backdrop-blur transition hover:bg-white hover:text-red-600"
        >
          <FiX className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <p className="truncate text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-400">
          {product?.productCategory || product?.brand || "Product"}
        </p>
        <Link
          href={href}
          className="mt-1 line-clamp-2 text-sm font-medium leading-snug text-[#200f13] transition hover:text-primary md:text-[15px]"
        >
          {product?.name}
        </Link>
        <div className="mt-1.5">
          <OfferPrice
            price={product?.price}
            discountPrice={product?.discountPrice}
            className="text-[15px] font-semibold text-[#200f13] md:text-base"
            strikeClassName="ml-1.5 text-xs font-normal text-gray-400 line-through"
            showTag
          />
        </div>

        <div className="mt-auto pt-3">
          <button
            type="button"
            onClick={onAddToCart}
            disabled={soldOut}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-full border border-[#200f13] text-[11px] font-semibold uppercase tracking-[0.18em] text-[#200f13] transition hover:bg-[#200f13] hover:text-white disabled:cursor-not-allowed disabled:border-gray-200 disabled:text-gray-400 disabled:hover:bg-transparent"
          >
            <FiShoppingBag className="h-4 w-4" aria-hidden />
            {soldOut ? "Sold out" : "Add to bag"}
          </button>
        </div>
      </div>
    </li>
  );
};

export default WishlistPageOverview;
