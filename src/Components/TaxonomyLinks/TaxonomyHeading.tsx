import { displayFont } from "@/utils/displayFont";

/** Title of a part under a listing, with the shop's gold thread. */
const TaxonomyHeading = ({
  children,
  thread = true,
}: {
  children: string;
  thread?: boolean;
}) => (
  <div className="flex items-center gap-4 self-start lg:gap-8">
    <h2
      className={`${displayFont.className} m-0 text-[25px] font-medium leading-tight text-[#5f0e27] [text-wrap:balance] lg:text-[clamp(30px,2.3vw,40px)]`}
    >
      {children}
    </h2>
    {thread ? (
      <span
        aria-hidden
        className="mt-1 h-[2px] min-w-[32px] flex-1 bg-[linear-gradient(to_right,#c9973f,#f3d9a4)]"
      />
    ) : null}
  </div>
);

export default TaxonomyHeading;
