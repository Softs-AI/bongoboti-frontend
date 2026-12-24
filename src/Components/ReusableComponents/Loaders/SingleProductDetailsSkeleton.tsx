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
    className="-mx-4 -mt-2 bg-[linear-gradient(#f8e9ed,#fbf4f5)] px-4 pb-6 pt-3 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10 lg:pb-8 lg:pt-4 xl:-mx-16 xl:px-16"
    role="status"
    aria-busy="true"
    aria-label="Loading product"
  >
    <span className="sr-only">Loading product…</span>
    <div className="min-[2400px]:[zoom:1.3] min-[3000px]:[zoom:1.6] min-[3600px]:[zoom:1.9]">
      <div className="mb-3 flex h-9 items-center gap-3 md:mb-3">
        <Bone className="h-4 w-16" />
        <Bone className="h-4 w-24" />
        <Bone className="h-4 w-40" />
      </div>

      <div className="grid gap-x-8 gap-y-6 md:grid-cols-2 lg:gap-x-5 min-[1600px]:grid-cols-[minmax(0,32fr)_minmax(0,68fr)]">
        {/* gallery */}
        <div className="flex min-w-0 flex-col gap-3">
          <Bone className="aspect-saree w-full min-w-0 !rounded-2xl" />
          <div className="flex shrink-0 gap-2.5">
            {Array.from({ length: 2 }).map((_, i) => (
              <Bone key={i} className="aspect-saree w-16 !rounded-lg" />
            ))}
          </div>
        </div>

        {/* buy column */}
        <div className="min-w-0 lg:rounded-3xl lg:bg-white lg:p-6 xl:p-8">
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
