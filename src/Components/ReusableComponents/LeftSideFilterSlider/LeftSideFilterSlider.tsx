"use client";
import { Dialog, Transition } from "@headlessui/react";
import { Fragment } from "react";
import { FiX } from "react-icons/fi";
import ProductFilterOptions from "../ProductFilterOptions/ProductFilterOptions";

interface Props {
  openFilterSlider: boolean;
  setOpenFilterSlider: (open: boolean) => void;
  pageType: string;
  brandName?: string;
  categoryName?: string;
  fixed?: { attribute: string; value: string };
}

/** Mobile filter drawer: slides in from the left with the chip filters. */
const LeftSideFilterSlider = ({
  openFilterSlider,
  setOpenFilterSlider,
  pageType,
  brandName,
  categoryName,
  fixed,
}: Props) => {
  return (
    <Transition.Root show={openFilterSlider} as={Fragment}>
      <Dialog
        as="div"
        className="relative"
        onClose={setOpenFilterSlider}
        style={{ zIndex: 999 }}
      >
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/40" />
        </Transition.Child>

        <div className="fixed inset-y-0 left-0 flex w-full max-w-[340px]">
          <Transition.Child
            as={Fragment}
            enter="transform transition ease-out duration-300"
            enterFrom="-translate-x-full"
            enterTo="translate-x-0"
            leave="transform transition ease-in duration-200"
            leaveFrom="translate-x-0"
            leaveTo="-translate-x-full"
          >
            <Dialog.Panel className="flex h-full w-full flex-col bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                <Dialog.Title className="text-sm font-semibold uppercase tracking-[0.22em] text-[#200f13]">
                  Filters
                </Dialog.Title>
                <button
                  type="button"
                  aria-label="Close filters"
                  onClick={() => setOpenFilterSlider(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100"
                >
                  <FiX className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-6">
                <ProductFilterOptions
                  variant="panel"
                  pageType={pageType}
                  brandName={brandName}
                  categoryName={categoryName}
                  fixed={fixed}
                />
              </div>
              <div className="border-t border-gray-100 p-4">
                <button
                  type="button"
                  onClick={() => setOpenFilterSlider(false)}
                  className="h-12 w-full rounded-full bg-[#200f13] text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-primary"
                >
                  Show results
                </button>
              </div>
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

export default LeftSideFilterSlider;
