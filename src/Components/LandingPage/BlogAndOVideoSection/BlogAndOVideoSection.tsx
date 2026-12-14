import { formatDate } from "@/Components/utils/formatDate";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ROUTES } from "@/Routes";
import { HomepageBlogCard } from "@/Components/LandingPage/LandingPageOverview/homePageContentTypes";
import Image from "next/image";
import Link from "next/link";
import { FaChevronRight } from "react-icons/fa";

interface Props {
  /**
   * Fetched on the server in `app/page.tsx`; no browser request here. Already
   * cut to the eight cards rendered below, and to the six fields they read.
   */
  blogs?: HomepageBlogCard[];
}

const BlogAndOVideoSection = ({ blogs }: Props) => {
  return (
    <>
      {blogs?.length ? (
        <>
          <div className="my-2 flex items-center justify-between pe-2">
            <span className="text-xl font-bold">Bongoboti Articles</span>
            <Link href={ROUTES.BLOGS.HOME}>
              <span className="flex items-center gap-1">
                <span className="text-[#4F378B]">View All</span>{" "}
                <FaChevronRight className="text-[#4F378B]" />
              </span>
            </Link>
          </div>
          <div className="grid grid-cols-12 gap-6">
            {blogs.map((sin) => (
              <Link
                href={ROUTES.BLOGS.VIEW(sin?.slug)}
                key={sin.id}
                className="col group col-span-12 rounded-xl border border-primary md:col-span-4 lg:col-span-3"
              >
                <div className="w-full overflow-hidden rounded-xl bg-white shadow-sm transition-all duration-300 hover:shadow-md">
                  <div className="relative h-[200px] w-full overflow-hidden">
                    <Image
                      className="object-fit transition-transform duration-300 group-hover:scale-105"
                      src={generateProductImage(sin.image)}
                      alt={sin.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                  </div>
                  <div className="p-4">
                    <p className="mb-2 text-sm text-gray-500">
                      {formatDate(sin.createdAt)}
                    </p>
                    <h3 className="mb-2 line-clamp-2 text-lg font-semibold text-gray-800 group-hover:text-[#4F378B]">
                      {sin.title}
                    </h3>
                    <p className="line-clamp-3 text-sm text-gray-600">
                      {sin.brief}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </>
      ) : (
        ""
      )}
    </>
  );
};

export default BlogAndOVideoSection;
