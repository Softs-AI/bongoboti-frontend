/*
 * Product page placeholder. It mirrors SingleProductDetailsOverview box for
 * box — same grid, paddings, photo aspect ratio, button heights — so when the
 * product arrives nothing moves; the blocks just fill in.
 * Keep it in step with:
 *   SingleProductDetailsOverview.tsx, SingleProductImageViewerTwo.tsx,
 *   ProductDetailsWithCartAndOtherIcons.tsx
 */

const Bone = ({ className = "" }: { className?: string }) => (
  <span
    aria-hidden
    className={`product-skeleton-bone block rounded-md ${className}`}
  />
);

const SingleProductDetailsSkeleton = () => (
  <div
    className="-mx-4 -mt-2 bg-[linear-gradient(#f8e9ed,#fbf4f5)] px-4 pb-8 pt-4 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10 lg:pb-14 lg:pt-6 xl:-mx-16 xl:px-16"
    role="status"
    aria-busy="true"
    aria-label="Loading product"
  >
    <span className="sr-only">Loading product…</span>
    <div className="min-[2400px]:[zoom:1.3] min-[3000px]:[zoom:1.6] min-[3600px]:[zoom:1.9]">
      <div className="mb-3 flex h-9 items-center gap-3 md:mb-5">
        <Bone className="h-4 w-16" />
        <Bone className="h-4 w-24" />
        <Bone className="h-4 w-40" />
      </div>

      <div className="grid gap-x-8 gap-y-6 md:grid-cols-2 xl:gap-x-10 min-[1600px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* gallery */}
        <div className="flex min-w-0 flex-col gap-3 lg:flex-row-reverse lg:gap-4">
          <Bone className="aspect-saree min-w-0 !rounded-2xl max-lg:w-full lg:flex-1" />
          <div className="flex shrink-0 gap-2.5 lg:w-[76px] lg:flex-col lg:gap-3 xl:w-[88px]">
            {Array.from({ length: 2 }).map((_, i) => (
              <Bone
                key={i}
                className="aspect-saree w-16 !rounded-lg lg:w-full"
              />
            ))}
          </div>
        </div>

        {/* buy column */}
        <div className="min-w-0 lg:rounded-3xl lg:bg-white lg:p-7 xl:p-10">
          <Bone className="h-5 w-32" />
          <Bone className="mt-3 h-8 w-11/12 lg:h-11" />
          <Bone className="mt-6 h-9 w-56 lg:h-11" />
          <Bone className="mt-3 h-7 w-64 !rounded-full" />
          <div className="mt-7 flex flex-wrap gap-3">
            <Bone className="h-12 w-[116px] shrink-0 !rounded-full" />
            <Bone className="h-12 flex-1" />
            <Bone className="h-12 w-full md:w-auto md:flex-1" />
          </div>
          <Bone className="mt-5 h-6 w-64" />
          <div className="mt-8 grid grid-cols-2 gap-x-4 sm:grid-cols-3 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="space-y-2 py-3">
                <Bone className="h-3.5 w-16" />
                <Bone className="h-4 w-24" />
              </div>
            ))}
          </div>
          <div className="mt-6 grid grid-cols-3 gap-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <Bone className="h-12 w-12 !rounded-full" />
                <Bone className="h-4 w-20" />
              </div>
            ))}
          </div>
          <div className="mt-8 space-y-3">
            <Bone className="h-12 w-full" />
            <Bone className="h-24 w-full" />
            <Bone className="h-12 w-full" />
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default SingleProductDetailsSkeleton;
