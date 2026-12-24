"use client";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { Dialog, Transition } from "@headlessui/react";
import { displayFont } from "@/utils/displayFont";
import { X } from "lucide-react";
import { Fragment, useContext } from "react";
import NoUserRightSideCartComponent from "./NoUserRightSideCartComponent";
import UserRightSideCartComponent from "./UserRightSideCartComponent";

interface Props {
  openCartSlider: boolean;
  setOpenCartSlider: (open: boolean) => void;
  accessToken: string;
}

const RightSideCartSlider = ({
  openCartSlider,
  setOpenCartSlider,
  accessToken,
}: Props) => {
  const { cartItems, localCartItems }: ContextDataType =
    useContext(LocalDataContext);

  const itemCount = accessToken
    ? (cartItems?.length ?? 0)
    : (localCartItems?.length ?? 0);

  const handleClose = () => setOpenCartSlider(false);

  return (
    <Transition.Root show={openCartSlider} as={Fragment}>
      <Dialog as="div" className="relative z-[99]" onClose={handleClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div
            className="fixed inset-0 bg-[#200f13]/50"
            aria-hidden="true"
            onClick={handleClose}
          />
        </Transition.Child>

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-[cubic-bezier(0.22,1,0.36,1)] duration-500"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in duration-200"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel
                  className="pointer-events-auto flex h-full w-screen max-w-md flex-col overflow-hidden bg-white shadow-2xl sm:rounded-l-3xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="cart-drawer-head flex items-center justify-between px-5 pb-6 pt-5">
                    <Dialog.Title className="m-0 flex items-baseline gap-3">
                      <span
                        className={`${displayFont.className} text-[26px] font-semibold leading-8 text-white`}
                      >
                        Your cart
                      </span>
                      <span className="text-sm font-medium text-[#f3d9a4]">
                        {itemCount} {itemCount === 1 ? "item" : "items"}
                      </span>
                    </Dialog.Title>
                    <button
                      type="button"
                      onClick={handleClose}
                      aria-label="Close cart"
                      className="hover:bg-white/15 -mr-1.5 flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f3d9a4]"
                    >
                      <X className="h-5 w-5" strokeWidth={1.5} />
                    </button>
                  </div>

                  <div className="flex min-h-0 flex-1 flex-col">
                    {accessToken ? (
                      <UserRightSideCartComponent
                        accessToken={accessToken}
                        setOpenCartSlider={setOpenCartSlider}
                      />
                    ) : (
                      <NoUserRightSideCartComponent
                        setOpenCartSlider={setOpenCartSlider}
                      />
                    )}
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

export default RightSideCartSlider;
