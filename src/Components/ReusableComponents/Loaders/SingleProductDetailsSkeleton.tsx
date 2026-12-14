/*
 * Product page placeholder. It mirrors SingleProductDetailsOverview box for
 * box — same grid, paddings, photo aspect ratio, button heights — so when the
 * product arrives nothing moves; the blocks just fill in.
 * Keep it in step with:
 *   SingleProductDetailsOverview.tsx, SingleProductImageViewerTwo.tsx,
 *   ProductDetailsWithCartAndOtherIcons.tsx
 */

const Bone = ({ className = "" }: { className?: string }) => (
  <span aria-hidden className={`product-skeleton-bone block rounded-md ${className}`} />
);

const SingleProductDetailsSkeleton = () => (
  <div className="mt-2" role="status" aria-busy="true" aria-label="Loading product">
    <span className="sr-only">Loading product…</span>
    <div className="pb-4 pt-0">
      <div className="grid grid-cols-12 gap-2">
        {/* product card */}
        <div className="col-span-12 rounded-2xl border border-[#eddadf] bg-white px-3 py-3 md:px-5 md:py-5 lg:col-span-9">
          {/* breadcrumb */}
          <div className="mb-2 flex h-5 items-center gap-2">
            <Bone className="h-3 w-10" />
            <Bone className="h-3 w-16" />
            <Bone className="h-3 w-40" />
          </div>

          <div className="grid grid-cols-12 gap-x-6 gap-y-3">
            {/* gallery */}
            <div className="col-span-12 sm:col-span-5">
              <div className="grid w-full grid-cols-12 gap-2 md:gap-0">
                <Bone className="col-span-10 aspect-square w-full !rounded-2xl sm:col-span-12" />
                <div className="col-span-2 flex max-h-[320px] flex-col gap-2 overflow-hidden sm:col-span-12 md:mt-4 md:flex-row md:gap-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Bone key={i} className="h-[60px] w-[60px] shrink-0 !rounded-lg 2xl:h-[80px] 2xl:w-[80px]" />
                  ))}
                </div>
              </div>
            </div>

            {/* details */}
            <div className="col-span-12 sm:col-span-7">
              <div className="px-1 md:px-2">
                {/* title */}
                <div className="mb-2 mt-1 space-y-2 md:mt-0">
                  <Bone className="h-6 w-11/12 lg:h-7" />
                  <Bone className="h-6 w-1/2 lg:h-7" />
                </div>

                {/* variants */}
                <div className="mt-3">
                  <Bone className="h-3 w-28" />
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="flex items-center gap-2 rounded-xl border border-[#efdee2] p-2">
                        <Bone className="h-8 w-8 shrink-0" />
                        <div className="flex-1 space-y-1.5">
                          <Bone className="h-3 w-4/5" />
                          <Bone className="h-2.5 w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* phones: price + buttons come before the spec box */}
                <div className="md:hidden">
                  <div className="mt-4 flex items-end gap-2.5">
                    <Bone className="h-8 w-28" />
                    <Bone className="h-4 w-12" />
                    <Bone className="h-5 w-10" />
                  </div>
                  <Bone className="mt-2.5 h-4 w-3/4" />
                  <Bone className="mt-2.5 h-6 w-56" />
                  <div className="mt-4 flex gap-2">
                    <Bone className="h-11 w-[106px] shrink-0 !rounded-xl" />
                    <Bone className="h-11 flex-1 !rounded-xl" />
                  </div>
                  <Bone className="mt-2 h-11 w-full !rounded-xl" />
                  <div className="mt-3 flex gap-4">
                    <Bone className="h-5 w-20" />
                    <Bone className="h-5 w-20" />
                    <Bone className="h-5 w-16" />
                  </div>
                </div>

                {/* spec box */}
                <div className="mt-2 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-[#8a1538]/10 sm:grid-cols-3">
                  {Array.from({ length: 7 }).map((_, i) => (
                    <div key={i} className="flex flex-col gap-1.5 bg-white px-2.5 py-2 sm:px-3">
                      <Bone className="h-2.5 w-12" />
                      <Bone className="h-3.5 w-20" />
                    </div>
                  ))}
                </div>

                {/* desktop: price, buttons, actions */}
                <div className="mt-4 hidden md:block">
                  <div className="flex items-end gap-2.5">
                    <Bone className="h-9 w-32 lg:h-10" />
                    <Bone className="h-5 w-14" />
                    <Bone className="h-5 w-10" />
                    <Bone className="h-6 w-32 !rounded-full" />
                  </div>
                  <Bone className="mt-2 h-4 w-72" />
                  <Bone className="mt-2 h-6 w-60" />
                  <div className="mt-5 flex gap-3">
                    <Bone className="h-11 w-[122px] shrink-0 !rounded-xl" />
                    <Bone className="h-11 flex-1 !rounded-xl" />
                    <Bone className="h-11 flex-1 !rounded-xl" />
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[#efdee2] pt-3">
                    <div className="flex gap-5">
                      <Bone className="h-5 w-20" />
                      <Bone className="h-5 w-20" />
                      <Bone className="h-5 w-16" />
                    </div>
                    <div className="flex gap-1.5">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <Bone key={i} className="h-8 w-8 !rounded-full" />
                      ))}
                    </div>
                  </div>
                </div>

                {/* short description */}
                <div className="my-3 space-y-2">
                  <Bone className="h-3.5 w-full" />
                  <Bone className="h-3.5 w-11/12" />
                  <Bone className="h-3.5 w-2/3" />
                </div>

                {/* trust cards */}
                <div className="mt-4 grid grid-cols-3 gap-2 sm:mt-5 sm:gap-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div
                      key={i}
                      className="flex flex-col items-center gap-1.5 rounded-xl border border-primary/10 bg-[#fdf7f8] px-2 py-3 sm:gap-2 sm:px-3 sm:py-4"
                    >
                      <Bone className="h-9 w-9 !rounded-full sm:h-11 sm:w-11" />
                      <Bone className="h-3 w-16" />
                      <Bone className="h-2.5 w-12" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* related products sidebar */}
        <div className="col-span-3 hidden flex-col rounded-lg border-2 px-2 py-2 shadow-lg md:px-3 md:py-4 lg:flex">
          <div className="mb-2 flex gap-2 border-b-2 border-primary pb-1 pr-8">
            <span className="font-semibold text-gray-900 md:text-lg lg:text-xl xl:text-2xl">Related</span>
            <span className="font-semibold text-[#8a1538] md:text-lg lg:text-xl xl:text-2xl">Products</span>
          </div>
          <div className="relative min-h-[420px] flex-1 overflow-hidden">
            <div className="absolute inset-0 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex gap-3 rounded-2xl border border-[#eddadf] bg-white p-2.5">
                  <Bone className="h-[120px] w-[96px] shrink-0 !rounded-xl" />
                  <div className="flex flex-1 flex-col gap-2 py-1">
                    <Bone className="h-2.5 w-20" />
                    <Bone className="h-3.5 w-full" />
                    <Bone className="h-3.5 w-3/4" />
                    <Bone className="h-4 w-16" />
                    <div className="mt-auto flex gap-1.5">
                      <Bone className="h-8 w-9 !rounded-lg" />
                      <Bone className="h-8 flex-1 !rounded-lg" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* description accordion */}
      <div className="mt-4 space-y-3 rounded-lg border-2 p-4 shadow-lg">
        {Array.from({ length: 4 }).map((_, i) => (
          <Bone key={i} className="h-12 w-full !rounded-lg" />
        ))}
      </div>
    </div>
  </div>
);

export default SingleProductDetailsSkeleton;
