import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { displayFont } from "@/utils/displayFont";
import Image from "next/image";

interface Props {
  title: string;
  /** Total matches; hidden when zero. */
  total: number;
  /** Image keys of the sarees listed here, shown as folds of their fabric. */
  photos: string[];
  /** Banner uploaded for this brand or category; replaces the folds. */
  banner?: string;
}

/** Title band of a listing page: the name beside the fabric of its own sarees. */
const ListingHeader = ({ title, total, photos, banner }: Props) => (
  <header className="relative flex min-h-[116px] items-center overflow-hidden rounded-2xl bg-[#5f0e27] md:min-h-[184px]">
    {banner ? (
      <div className="listing-banner" aria-hidden>
        <Image
          src={generateProductImage(banner)}
          alt=""
          fill
          priority
          sizes="60vw"
          className="object-cover object-[50%_30%]"
        />
      </div>
    ) : (
      <div className="listing-folds" aria-hidden>
        {photos.map((photo) => (
          <span key={photo} className="listing-fold">
            <Image
              src={generateProductImage(photo)}
              alt=""
              fill
              priority
              sizes="420px"
            />
          </span>
        ))}
      </div>
    )}

    <div className="relative max-w-[62%] px-5 py-5 md:max-w-[54%] md:px-10">
      <h1
        className={`${displayFont.className} m-0 text-balance text-[26px] font-semibold leading-[1.15] text-white md:text-[44px]`}
      >
        {title}
      </h1>
      {total > 0 ? (
        <p className="m-0 mt-1.5 text-sm text-[#f3d9a4] md:mt-2.5 md:text-base">
          {total} {total === 1 ? "product" : "products"}
        </p>
      ) : null}
    </div>
  </header>
);

export default ListingHeader;
