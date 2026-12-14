"use client";
import ProductsListViewer from "@/Components/ReusableComponents/ProductsListViewer/ProductsListViewer";
import TitleViewer from "@/Components/ReusableComponents/TitleViewer/TitleViewer";
import { generateProductImage } from "@/Components/utils/GenerateProductImage";
import { ROUTES } from "@/Routes";
import { SingleProductOfList } from "@/Types/productTypes";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { HomepageViewSection } from "./homePageContentTypes";

interface Props {
  accessToken?: string;
  singleHomeContent?: HomepageViewSection;
  /**
   * The section's products, which `/homepage/get-all-home` now returns
   * populated. They were bare ids until recently, so each strip cost a further
   * `/homepage/single/:id` request before it could render.
   */
  products?: SingleProductOfList[];
}

const HomepageSingleContentWithApi = ({
  singleHomeContent,
  products,
  accessToken,
}: Props) => {
  const router = useRouter();

  return (
    <div className="mt-4 md:mt-8">
      {singleHomeContent?.imageUrl && (
        <Image
          height={100}
          width={100}
          src={generateProductImage(singleHomeContent?.imageUrl)}
          alt="Carousel Image 1"
          className="mb-4 mt-8 max-h-[500px] w-full object-cover"
        />
      )}

      <TitleViewer
        titleOne="Shop From"
        titleTwo={
          singleHomeContent?.name ?? singleHomeContent?.selectedOption ?? ""
        }
        seeAllButton={true}
        handleClick={() =>
          router.push(
            singleHomeContent?.selectedType === "category"
              ? ROUTES.PRODUCTS.CATEGORY(
                  singleHomeContent?.selectedOption ?? "",
                )
              : ROUTES.BRANDS.VIEW(singleHomeContent?.selectedOption ?? ""),
          )
        }
      />

      <ProductsListViewer
        productList={products}
        loading={false}
        accessToken={accessToken ?? ""}
        xxl={6}
        xl={5}
        lg={4}
        md={3}
        sm={2}
      />
    </div>
  );
};

export default HomepageSingleContentWithApi;
