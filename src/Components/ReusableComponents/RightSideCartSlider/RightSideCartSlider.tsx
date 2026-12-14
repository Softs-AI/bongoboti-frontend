"use client";
import { ContextDataType, LocalDataContext } from "@/Context/LocalDataProvider";
import { Dialog, Transition } from "@headlessui/react";
import { ShoppingBag, X } from "lucide-react";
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
    ? cartItems?.length ?? 0
    : localCartItems?.length ?? 0;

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
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            aria-hidden="true"
            onClick={handleClose}
          />
        </Transition.Child>

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-out duration-300"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in duration-200"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel
                  className="pointer-events-auto flex h-full w-screen max-w-md flex-col bg-gradient-to-b from-[#fcf5f7] to-white shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="border-b border-gray-100 bg-white/80 px-5 py-4 backdrop-blur-sm">
                    <div className="flex items-center justify-between">
                      <Dialog.Title className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8a1538]/10 text-[#8a1538]">
                          <ShoppingBag className="h-5 w-5" />
                        </span>
                        <span>
                          <span className="block text-base font-bold text-gray-900">
                            Your Bag
                          </span>
                          <span className="text-xs font-medium text-gray-500">
                            {itemCount} item{itemCount !== 1 ? "s" : ""}
                          </span>
                        </span>
                      </Dialog.Title>
                      <button
                        type="button"
                        onClick={handleClose}
                        aria-label="Close cart"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 shadow-sm transition-all hover:scale-105 hover:border-[#8a1538]/30 hover:text-[#8a1538]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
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
