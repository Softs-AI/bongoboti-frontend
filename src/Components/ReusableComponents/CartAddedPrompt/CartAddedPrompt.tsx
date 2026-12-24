"use client";

import {
  CART_ITEM_ADDED_EVENT,
  CartAddedDetail,
} from "@/Components/utils/cartAddedEvent";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { useOfferPrice } from "@/hooks/useActiveOffers";
import { ROUTES } from "@/Routes";
import { getCartApi } from "@/services/cartServices";
import { addToCheckoutApi } from "@/services/checkoutServices";
import { SingleLocalCartItem } from "@/Types/localCartTypes";
import { Dialog, Transition } from "@headlessui/react";
import { useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import toast from "react-hot-toast";
import { FiCheck, FiX } from "react-icons/fi";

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
          <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px]" />
        </Transition.Child>

        <div className="fixed inset-0 z-10 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="opacity-0 translate-y-2 scale-95"
              enterTo="opacity-100 translate-y-0 scale-100"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 translate-y-0 scale-100"
              leaveTo="opacity-0 translate-y-2 scale-95"
            >
              <Dialog.Panel className="relative w-full max-w-sm overflow-hidden rounded-2xl bg-white p-5 text-left shadow-2xl sm:p-6">
                <button
                  type="button"
                  onClick={dismiss}
                  aria-label="Close"
                  className="absolute right-3 top-3 rounded-full p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <FiX className="text-lg" />
                </button>

                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-100 text-green-700">
                    <FiCheck className="text-base" aria-hidden="true" />
                  </span>
                  <Dialog.Title className="text-base font-bold text-gray-900">
                    Added to your cart
                  </Dialog.Title>
                </div>

                {item?.name ? (
                  <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#faf0f2] p-3">
                    {item.imageUrl ? (
                      <Image
                        src={generateProductImage(item.imageUrl)}
                        alt={item.name}
                        width={56}
                        height={56}
                        className="h-14 w-14 shrink-0 rounded-lg bg-white object-contain"
                      />
                    ) : null}
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-sm font-medium leading-5 text-gray-900">
                        {item.name}
                      </p>
                      {item.price ? (
                        <p className="mt-0.5 text-sm font-bold text-primary">
                          ৳ {finalPrice.toLocaleString("en-US")}
                          {unitOff > 0 ? (
                            <s className="ml-1.5 text-xs font-normal text-gray-500">
                              ৳{Number(item.price).toLocaleString("en-US")}
                            </s>
                          ) : null}
                          {item.quantity && item.quantity > 1 ? (
                            <span className="ml-1 font-normal text-gray-500">
                              × {item.quantity}
                            </span>
                          ) : null}
                        </p>
                      ) : null}
                    </div>
                  </div>
                ) : null}

                <div className="mt-5 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={goToCheckout}
                    disabled={isCheckingOut}
                    aria-busy={isCheckingOut}
                    className="w-full rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#880f2d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-80"
                  >
                    {isCheckingOut ? "Preparing checkout…" : "Checkout now"}
                  </button>
                  <button
                    type="button"
                    onClick={dismiss}
                    className="w-full rounded-full border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-800 transition hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    Continue shopping
                  </button>
                  <button
                    type="button"
                    onClick={goToCart}
                    className="w-full py-1 text-sm font-medium text-gray-500 underline underline-offset-2 transition hover:text-primary"
                  >
                    View cart
                  </button>
                </div>

                <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 border-t border-gray-100 pt-3 text-xs text-gray-600 sm:text-sm">
                  <input
                    type="checkbox"
                    checked={dontShowAgain}
                    onChange={(event) => setDontShowAgain(event.target.checked)}
                    className="h-4 w-4 cursor-pointer rounded border-gray-300 accent-primary"
                  />
                  Don&apos;t show this again this session
                </label>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

export default CartAddedPrompt;
