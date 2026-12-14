import { HiOutlineArrowRight } from "react-icons/hi";

interface Props {
  titleOne: string;
  titleTwo: string;
  seeAllButton: boolean;
  handleClick?: () => void;
  /**
   * Heading level for the section title. Sections nested under a page heading
   * should drop to "h3" so the document outline stays in order.
   */
  as?: "h2" | "h3";
}

const TitleViewer = ({
  titleOne,
  titleTwo,
  seeAllButton,
  handleClick,
  as: Heading = "h2",
}: Props) => {
  return (
    <div className="flex items-end justify-between gap-3 pb-4 md:pb-8">
      <div className="min-w-0">
        {/* Both halves are optional in practice — most call sites pass only one,
            so each is rendered conditionally and the gap comes from the flex
            container rather than a space between them. */}
        <Heading className="flex flex-wrap items-baseline gap-x-2 text-lg font-bold leading-tight tracking-tight text-[#200f13] md:text-2xl lg:text-3xl">
          {titleOne ? <span>{titleOne}</span> : null}
          {titleTwo ? <span className="text-[#6b1030]">{titleTwo}</span> : null}
        </Heading>

        {/* Accent rule. Sized to itself rather than to the text, so a one-word
            and a four-word title still line up down a page of sections. */}
        <span
          aria-hidden="true"
          className="mt-2 block h-[3px] w-12 rounded-full bg-gradient-to-r from-[#6b1030] via-primary to-tertiary md:mt-3 md:w-16"
        />
      </div>

      {seeAllButton ? (
        <button
          type="button"
          onClick={handleClick}
          className="group inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#9c2543] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#6b1030] transition-all duration-200 hover:border-[#6b1030] hover:bg-[#6b1030] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b1030] focus-visible:ring-offset-2 md:px-4 md:py-2 md:text-sm"
        >
          View All
          <HiOutlineArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>
      ) : null}
    </div>
  );
};

export default TitleViewer;
