"use client";

import {
  CART_ITEM_ADDED_EVENT,
  CartAddedDetail,
} from "@/Components/utils/cartAddedEvent";
import { LongArrow } from "@/Components/Shared/LowerNavbar/menuParts";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { useOfferPrice } from "@/hooks/useActiveOffers";
import { ROUTES } from "@/Routes";
import { getCartApi } from "@/services/cartServices";
import { addToCheckoutApi } from "@/services/checkoutServices";
import { SingleLocalCartItem } from "@/Types/localCartTypes";
import { displayFont } from "@/utils/displayFont";
import { Dialog, Transition } from "@headlessui/react";
import { useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Fragment, useCallback, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { X } from "lucide-react";

/**
 * Asks "checkout now, or keep shopping?" once an item is in the cart.
 *
 * Mounted once per layout and driven by the `cartItemAdded` event, so all
 * thirteen add-to-cart call sites share one dialog rather than each carrying
 * its own copy.
 *
 * Built on the same Headless UI `Dialog` the cart drawer uses, which brings the
 * focus trap, the Escape handler and the `aria-modal` semantics with it —
 * important here because this appears unprompted and must not strand keyboard
 * focus behind it. Continuing to shop is the low-friction path, so Escape,
 * the backdrop and the close button all resolve to it.
 *
 * A visitor adding several items can opt out with "Don't show this again". The
 * choice lasts for the browser session — `sessionStorage`, so it survives
 * navigation and reloads but not closing the tab.
 */

const HIDE_PROMPT_KEY = "bongoboti:hideCartAddedPrompt";

/**
 * In-memory copy of the opt-out. `sessionStorage` can throw (Safari private
 * mode, blocked site data), and this also keeps the choice in step between the
 * homepage and shop layouts, which each mount their own prompt.
 */
let hiddenThisSession = false;

const isPromptHidden = () => {
  if (hiddenThisSession) return true;
  try {
    return window.sessionStorage.getItem(HIDE_PROMPT_KEY) === "1";
  } catch {
    return false;
  }
};

const hidePromptForSession = () => {
  hiddenThisSession = true;
  try {
    window.sessionStorage.setItem(HIDE_PROMPT_KEY, "1");
  } catch {
    // The in-memory flag still covers the rest of this visit.
  }
};

interface Props {
  /** Signed-in visitors check out through the API; guests through local
   * storage — the same split the cart drawer makes. */
  accessToken?: string;
}

const CartAddedPrompt = ({ accessToken }: Props) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { handleAddToLocalCheckout }: ContextDataType =
    useContext(LocalDataContext);
  const [isOpen, setIsOpen] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [item, setItem] = useState<CartAddedDetail | null>(null);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  // Call sites send the price before the running offer; show what is charged.
  const { finalPrice, unitOff } = useOfferPrice(item?.price ?? 0);

  useEffect(() => {
    const onAdded = (event: Event) => {
      if (isPromptHidden()) return;
      const detail = (event as CustomEvent<CartAddedDetail>).detail;
      setItem(detail ?? null);
      setIsOpen(true);
    };

    window.addEventListener(CART_ITEM_ADDED_EVENT, onAdded);
    return () => window.removeEventListener(CART_ITEM_ADDED_EVENT, onAdded);
  }, []);

  // Every way out goes through here, so the box is honoured however the
  // dialog is left — close button, Escape, backdrop, or one of the actions.
  const dismiss = useCallback(() => {
    if (dontShowAgain) hidePromptForSession();
    setIsOpen(false);
  }, [dontShowAgain]);

  /**
   * The checkout page shows the *checkout*, not the cart — a separate list
   * that is only written when someone presses checkout. Going straight there
   * showed whatever an earlier checkout had left behind, so the whole cart is
   * moved across first, exactly as the cart drawer's checkout button does.
   *
   * The cart is read fresh at click time rather than from context: for a
   * signed-in visitor the context copy is refetching after the add that opened
   * this prompt, and may not include that item yet.
   */
  const goToCheckout = useCallback(async () => {
    if (isCheckingOut) return;
    setIsCheckingOut(true);

    try {
      if (accessToken) {
        const cart = await queryClient.fetchQuery(
          getCartApi().getKey(),
          getCartApi().api,
          { staleTime: 0 },
        );
        const products = (cart?.results ?? []).map((item) => ({
          productDetails: item.productId,
          quantity: item.quantity,
        }));
        if (!products.length) throw new Error("Cart is empty");

        await addToCheckoutApi().api({ products });
      } else {
        let items: SingleLocalCartItem[] = [];
        try {
          items = JSON.parse(localStorage.getItem("cartItems") ?? "[]");
        } catch {
          // Unreadable cart — handled as empty below.
        }
        if (!items.length) throw new Error("Cart is empty");
        handleAddToLocalCheckout(items);
      }

      dismiss();
      router.push(ROUTES.CHECKOUT);
    } catch {
      toast.error("Couldn't start checkout. Please try again.", {
        id: "cart-prompt-checkout",
      });
    } finally {
      setIsCheckingOut(false);
    }
  }, [
    accessToken,
    dismiss,
    handleAddToLocalCheckout,
    isCheckingOut,
    queryClient,
    router,
  ]);

  const goToCart = useCallback(() => {
    dismiss();
    router.push(ROUTES.CART);
  }, [dismiss, router]);

  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-[1000]" onClose={dismiss}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-[#200f13]/50" />
        </Transition.Child>

        <div className="fixed inset-0 z-10 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-[cubic-bezier(0.22,1,0.36,1)] duration-[400ms]"
              enterFrom="opacity-0 translate-y-6 scale-95"
              enterTo="opacity-100 translate-y-0 scale-100"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 translate-y-0 scale-100"
              leaveTo="opacity-0 translate-y-2 scale-95"
            >
              <Dialog.Panel className="relative w-full max-w-[420px] overflow-hidden rounded-[20px] bg-white text-left shadow-2xl">
                <div className="cart-drawer-head flex items-center justify-between gap-3 pb-6 pl-5 pr-3 pt-4 sm:pl-6">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f3d9a4] text-[#5f0e27]">
                      <svg
                        viewBox="0 0 24 24"
                        className="added-tick h-[18px] w-[18px]"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path pathLength="1" d="m5 12.5 4.5 4.5L19 7.5" />
                      </svg>
                    </span>
                    <Dialog.Title
                      className={`${displayFont.className} m-0 text-[22px] font-semibold leading-7 text-white`}
                    >
                      Added to your cart
                    </Dialog.Title>
                  </div>
                  <button
                    type="button"
                    onClick={dismiss}
                    aria-label="Close"
                    className="hover:bg-white/15 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f3d9a4]"
                  >
                    <X className="h-5 w-5" strokeWidth={1.5} />
                  </button>
                </div>

                <div className="px-5 pb-4 pt-5 sm:px-6">
                  {item?.name ? (
                    <div className="flex items-center gap-4">
                      {item.imageUrl ? (
                        <div className="relative h-[136px] w-[102px] shrink-0 overflow-hidden rounded-xl bg-[#f3dfe4]">
                          <Image
                            src={generateProductImage(item.imageUrl)}
                            alt={item.name}
                            fill
                            sizes="102px"
                            className="object-cover object-[50%_20%]"
                          />
                        </div>
                      ) : null}
                      <div className="min-w-0">
                        <p
                          className={`${displayFont.className} m-0 line-clamp-3 text-lg font-semibold leading-6 text-[#200f13]`}
                        >
                          {item.name}
                        </p>
                        {item.price ? (
                          <p className="m-0 mt-2.5 flex flex-wrap items-baseline gap-x-2 tabular-nums">
                            <span className="text-xl font-bold leading-7 text-[#8a1538]">
                              ৳{finalPrice.toLocaleString("en-US")}
                            </span>
                            {unitOff > 0 ? (
                              <s className="text-sm text-[#8b767c]">
                                ৳{Number(item.price).toLocaleString("en-US")}
                              </s>
                            ) : null}
                            {item.quantity && item.quantity > 1 ? (
                              <span className="text-sm text-[#6b5a5f]">
                                × {item.quantity}
                              </span>
                            ) : null}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  ) : null}

                  <button
                    type="button"
                    onClick={goToCheckout}
                    disabled={isCheckingOut}
                    aria-busy={isCheckingOut}
                    className="menu-arrow-host mt-5 flex h-[52px] w-full items-center justify-center gap-3 rounded-full bg-[#7a1232] text-base font-semibold text-white transition-colors hover:bg-[#5f0e27] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9973f] disabled:cursor-wait disabled:opacity-80"
                  >
                    {isCheckingOut ? "Preparing checkout…" : "Checkout now"}
                    <LongArrow className="text-[#f3d9a4]" />
                  </button>
                  <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={goToCart}
                      className="h-12 rounded-full border border-[#e3c3cb] text-[15px] font-semibold text-[#5f0e27] transition-colors hover:border-[#7a1232] hover:bg-[#fbf4f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9973f]"
                    >
                      View cart
                    </button>
                    <button
                      type="button"
                      onClick={dismiss}
                      className="h-12 rounded-full border border-[#e3c3cb] text-[15px] font-semibold text-[#5f0e27] transition-colors hover:border-[#7a1232] hover:bg-[#fbf4f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9973f]"
                    >
                      Keep shopping
                    </button>
                  </div>

                  <label className="mt-3 flex min-h-[40px] cursor-pointer items-center justify-center gap-2 text-[13px] text-[#6b5a5f]">
                    <input
                      type="checkbox"
                      checked={dontShowAgain}
                      onChange={(event) =>
                        setDontShowAgain(event.target.checked)
                      }
                      className="h-4 w-4 cursor-pointer rounded accent-[#7a1232]"
                    />
                    Don&apos;t show this again this session
                  </label>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

export default CartAddedPrompt;
