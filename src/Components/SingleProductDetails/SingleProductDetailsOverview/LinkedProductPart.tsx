"use client";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { ROUTES } from "@/Routes";
import { SingleProductDetailsType } from "@/Types/productTypes";
import { addToCartApi } from "@/services/cartServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateUserData } from "@/services/invalidateUserData";
import Image from "next/image";
import Link from "next/link";
import { displayFont } from "@/utils/displayFont";
import { useOfferPrice } from "@/hooks/useActiveOffers";
import { useContext } from "react";
import toast from "react-hot-toast";
import { notifyCartItemAdded } from "@/Components/utils/cartAddedEvent";

interface Props {
  productDetails: SingleProductDetailsType;
  accessToken: string;
}
const LinkedProductPart = ({ productDetails, accessToken }: Props) => {
  const queryClient = useQueryClient();
  const { handleAddToLocalCart }: ContextDataType =
    useContext(LocalDataContext);

  const { api: AddToCartApi } = addToCartApi();

  const { mutateAsync: addToCartMutateAsync } = useMutation(AddToCartApi, {
    onSuccess: () => {
      handleAddSecondProductToCart();
    },
  });

  const handleAddCurrentProductToCart = async () => {
    const productInfo = {
      productId: productDetails?._id || "",
      quantity: 1,
    };

    if (accessToken) {
      addToCartMutateAsync(productInfo).then(() =>
        notifyCartItemAdded({
          name: productDetails?.name,
          imageUrl: productDetails?.mainImageUrl,
          price: productDetails?.discountPrice,
          quantity: 1,
        }),
      );
    } else {
      const data = {
        id: productDetails?.id,
        name: productDetails?.name,
        variantLabel: productDetails?.variantLabel,
        price: productDetails?.price,
        discountPrice: productDetails?.discountPrice,
        deal: productDetails?.deal,
        mainImageUrl: productDetails?.mainImageUrl,
        rating: productDetails?.rating,
        brand: productDetails?.brand,
        isAvailable: productDetails?.isAvailable,
        quantity: 1,
      };
      handleAddToLocalCart(data);
      handleAddSecondProductToCart();
      // Once for the bundle, matching the signed-in path above — the linked
      // product's own add below stays silent so this does not open twice.
      notifyCartItemAdded({
        name: productDetails?.name,
        imageUrl: productDetails?.mainImageUrl,
        price: productDetails?.discountPrice,
        quantity: 1,
      });
    }
  };

  const { mutateAsync: addToCartSecondMutateAsync } = useMutation(
    AddToCartApi,
    {
      onSuccess: () => {
        invalidateUserData(queryClient);
      },
    },
  );
  const handleAddSecondProductToCart = async () => {
    const productInfo = {
      productId: productDetails?.linkedProduct?._id || "",
      quantity: 1,
    };

    if (accessToken) {
      toast.promise(
        addToCartSecondMutateAsync(productInfo),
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
      const productDetailsForCart = {
        id: productDetails?.linkedProduct?.id ?? "",
        name: productDetails?.linkedProduct?.name ?? "",
        variantLabel: productDetails?.linkedProduct?.variantLabel ?? "",
        price: productDetails?.linkedProduct?.price ?? 0,
        discountPrice: productDetails?.linkedProduct?.discountPrice ?? 0,
        deal: productDetails?.linkedProduct?.deal ?? "",
        mainImageUrl: productDetails?.linkedProduct?.mainImageUrl ?? "",
        rating: productDetails?.linkedProduct?.rating ?? 0,
        brand: productDetails?.linkedProduct?.brand ?? "",
        isAvailable: productDetails?.linkedProduct?.isAvailable ?? false,
        quantity: 1,
      };
      handleAddToLocalCart(productDetailsForCart);
      toast.success("Product Added to cart Successful");
    }
  };
  const linked = productDetails?.linkedProduct;
  // With any running offer, as the cart will charge.
  const { finalPrice } = useOfferPrice(productDetails?.discountPrice);
  const { finalPrice: linkedPrice } = useOfferPrice(linked?.discountPrice ?? 0);
  const items = [productDetails, linked].filter(
    (item): item is NonNullable<typeof item> => Boolean(item),
  );

  return (
    <section className="grid gap-x-14 gap-y-6 rounded-2xl bg-[#fbf4f5] px-5 py-7 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-center lg:px-12 lg:py-10">
      <div className="min-w-0">
        <h2
          className={`${displayFont.className} m-0 text-[25px] font-medium leading-tight text-[#5f0e27] lg:text-[32px]`}
        >
          Frequently bought together
        </h2>
        <ul className="m-0 mt-5 grid list-none gap-5 p-0 sm:grid-cols-2">
          {items.map((item) => (
            <li key={item._id} className="m-0 min-w-0">
              <Link
                href={ROUTES.PRODUCTS.VIEW(item.slug)}
                className="group flex items-center gap-4 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a1538]"
              >
                <span className="relative block aspect-saree w-20 shrink-0 overflow-hidden rounded-xl lg:w-24">
                  <Image
                    src={generateProductImage(item.mainImageUrl)}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </span>
                <span className="min-w-0">
                  <span
                    className={`${displayFont.className} block text-lg font-medium leading-snug text-[#2b1016] transition-colors group-hover:text-[#8a1538]`}
                  >
                    {item.name}
                  </span>
                  <span className="mt-1 block text-base font-semibold text-[#8a1538]">
                    ৳{item === linked ? linkedPrice : finalPrice}
                    {item.price > item.discountPrice ? (
                      <s className="ml-2 text-sm font-normal text-[#80606a]">
                        ৳{item.price}
                      </s>
                    ) : null}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="lg:text-right">
        <p className="m-0 text-base text-[#6d5a60]">Total price</p>
        <p className="m-0 text-[30px] font-semibold leading-tight text-[#5f0e27]">
          ৳{finalPrice + linkedPrice}
        </p>
        <button
          type="button"
          className="mt-4 inline-flex h-12 items-center rounded-full bg-[#5f0e27] px-7 text-base font-semibold text-white transition-colors hover:bg-[#8a1538] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a1538]"
          onClick={() => handleAddCurrentProductToCart()}
        >
          Add both to cart
        </button>
      </div>
    </section>
  );
};

export default LinkedProductPart;
